import argparse
import os
import random
import warnings
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from torch.utils.data import DataLoader
from torchvision import datasets, transforms

warnings.filterwarnings("ignore")

ROOT = Path(__file__).resolve().parent.parent
DATASET_ROOT = ROOT / "dataset"
MODEL_DIR = ROOT / "backend" / "models"
MODEL_DIR.mkdir(parents=True, exist_ok=True)

IMAGE_SIZE = 224
BATCH_SIZE = 8
EPOCHS = 50
LEARNING_RATE = 1e-4
NUM_CLASSES = 2


def set_seed(seed=42):
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)


class ChannelAttention(nn.Module):
    def __init__(self, channels, reduction=16):
        super().__init__()
        self.avg_pool = nn.AdaptiveAvgPool2d(1)
        self.max_pool = nn.AdaptiveMaxPool2d(1)
        self.fc = nn.Sequential(nn.Conv2d(channels, channels // reduction, 1, bias=False), nn.ReLU(), nn.Conv2d(channels // reduction, channels, 1, bias=False))
        self.sigmoid = nn.Sigmoid()

    def forward(self, x):
        avg = self.fc(self.avg_pool(x))
        mx = self.fc(self.max_pool(x))
        return self.sigmoid(avg + mx)


class SpatialAttention(nn.Module):
    def __init__(self, kernel_size=7):
        super().__init__()
        self.conv = nn.Conv2d(2, 1, kernel_size, padding=kernel_size // 2, bias=False)
        self.sigmoid = nn.Sigmoid()

    def forward(self, x):
        avg = torch.mean(x, dim=1, keepdim=True)
        mx, _ = torch.max(x, dim=1, keepdim=True)
        x = torch.cat([avg, mx], dim=1)
        return self.sigmoid(self.conv(x))


class ResidualBlock(nn.Module):
    def __init__(self, in_channels, out_channels, stride=1):
        super().__init__()
        self.conv1 = nn.Conv2d(in_channels, out_channels, 3, stride=stride, padding=1, bias=False)
        self.bn1 = nn.BatchNorm2d(out_channels)
        self.conv2 = nn.Conv2d(out_channels, out_channels, 3, padding=1, bias=False)
        self.bn2 = nn.BatchNorm2d(out_channels)
        self.shortcut = nn.Sequential() if stride == 1 and in_channels == out_channels else nn.Sequential(nn.Conv2d(in_channels, out_channels, 1, stride=stride, bias=False), nn.BatchNorm2d(out_channels))
        self.ca = ChannelAttention(out_channels)
        self.sa = SpatialAttention()

    def forward(self, x):
        identity = self.shortcut(x)
        out = F.relu(self.bn1(self.conv1(x)))
        out = self.bn2(self.conv2(out))
        out = self.ca(out) * out
        out = self.sa(out) * out
        out += identity
        return F.relu(out)


class AortaFormer(nn.Module):
    def __init__(self, num_classes=2):
        super().__init__()
        self.stem = nn.Sequential(nn.Conv2d(3, 32, 3, padding=1, bias=False), nn.BatchNorm2d(32), nn.ReLU(inplace=True))
        self.block1 = ResidualBlock(32, 64)
        self.block2 = ResidualBlock(64, 128)
        self.pool = nn.AdaptiveAvgPool2d(1)
        self.classifier = nn.Sequential(nn.Flatten(), nn.Linear(128, 64), nn.ReLU(), nn.Dropout(0.3), nn.Linear(64, num_classes))

    def forward(self, x):
        x = self.stem(x)
        x = self.block1(x)
        x = self.block2(x)
        x = self.pool(x)
        return self.classifier(x)


class CNNBranch(nn.Module):
    def __init__(self, in_channels=3, out_channels=64):
        super().__init__()
        self.conv1 = nn.Conv2d(in_channels, 32, 3, padding=1, bias=False)
        self.bn1 = nn.BatchNorm2d(32)
        self.conv2 = nn.Conv2d(32, out_channels, 3, padding=1, bias=False)
        self.bn2 = nn.BatchNorm2d(out_channels)
        self.pool = nn.MaxPool2d(2)

    def forward(self, x):
        x = F.relu(self.bn1(self.conv1(x)))
        x = self.pool(x)
        x = F.relu(self.bn2(self.conv2(x)))
        x = self.pool(x)
        return x


class FrequencyBranch(nn.Module):
    def __init__(self, in_channels=3, out_channels=64):
        super().__init__()
        self.conv1 = nn.Conv2d(in_channels, 32, 3, padding=1, bias=False)
        self.bn1 = nn.BatchNorm2d(32)
        self.conv2 = nn.Conv2d(32, out_channels, 3, padding=1, bias=False)
        self.bn2 = nn.BatchNorm2d(out_channels)
        self.pool = nn.MaxPool2d(2)

    def forward(self, x):
        x = x.float()
        fft = torch.fft.fft2(x, dim=(-2, -1), norm="ortho")
        fft_shift = torch.fft.fftshift(fft, dim=(-2, -1))
        magnitude = torch.log1p(torch.abs(fft_shift))
        out = F.relu(self.bn1(self.conv1(magnitude)))
        out = self.pool(out)
        out = F.relu(self.bn2(self.conv2(out)))
        out = self.pool(out)
        return out


class FrequencyFusionNet(nn.Module):
    def __init__(self, num_classes=2):
        super().__init__()
        self.cnn_branch = CNNBranch(3, 64)
        self.freq_branch = FrequencyBranch(3, 64)
        self.fusion = nn.Sequential(nn.Conv2d(128, 128, 1, bias=False), nn.BatchNorm2d(128), nn.ReLU(inplace=True))
        self.res_conv1 = nn.Conv2d(128, 128, 3, padding=1, bias=False)
        self.res_bn1 = nn.BatchNorm2d(128)
        self.res_conv2 = nn.Conv2d(128, 128, 3, padding=1, bias=False)
        self.res_bn2 = nn.BatchNorm2d(128)
        self.gap = nn.AdaptiveAvgPool2d(1)
        self.classifier = nn.Sequential(nn.Flatten(), nn.Linear(128, 128), nn.ReLU(), nn.Dropout(0.5), nn.Linear(128, num_classes))

    def forward(self, x):
        spatial_feat = self.cnn_branch(x)
        freq_feat = self.freq_branch(x)
        fused = torch.cat([spatial_feat, freq_feat], dim=1)
        fused = self.fusion(fused)
        identity = fused
        out = self.res_conv1(fused)
        out = self.res_bn1(out)
        out = F.relu(out)
        out = self.res_conv2(out)
        out = self.res_bn2(out)
        out += identity
        out = F.relu(out)
        out = self.gap(out)
        return self.classifier(out)


class SobelEdge(nn.Module):
    def __init__(self):
        super().__init__()
        sobel_x = torch.tensor([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], dtype=torch.float32)
        sobel_y = torch.tensor([[-1, -2, -1], [0, 0, 0], [1, 2, 1]], dtype=torch.float32)
        self.register_buffer("sobel_x", sobel_x.view(1, 1, 3, 3))
        self.register_buffer("sobel_y", sobel_y.view(1, 1, 3, 3))

    def forward(self, x):
        gray = 0.2989 * x[:, 0:1] + 0.5870 * x[:, 1:2] + 0.1140 * x[:, 2:3]
        gx = F.conv2d(gray, self.sobel_x, padding=1)
        gy = F.conv2d(gray, self.sobel_y, padding=1)
        edge = torch.sqrt(gx ** 2 + gy ** 2 + 1e-6)
        return edge.repeat(1, 3, 1, 1)


class ImageCNNBranch(nn.Module):
    def __init__(self, in_channels=3, out_channels=64):
        super().__init__()
        self.conv1 = nn.Conv2d(in_channels, 32, 3, padding=1, bias=False)
        self.bn1 = nn.BatchNorm2d(32)
        self.conv2 = nn.Conv2d(32, out_channels, 3, padding=1, bias=False)
        self.bn2 = nn.BatchNorm2d(out_channels)
        self.pool = nn.MaxPool2d(2)

    def forward(self, x):
        x = F.relu(self.bn1(self.conv1(x)))
        x = self.pool(x)
        x = F.relu(self.bn2(self.conv2(x)))
        x = self.pool(x)
        return x


class EdgeAwareNet(nn.Module):
    def __init__(self, num_classes=2):
        super().__init__()
        self.sobel = SobelEdge()
        self.image_branch = ImageCNNBranch(3, 64)
        self.edge_branch = ImageCNNBranch(3, 64)
        self.fusion = nn.Sequential(nn.Conv2d(128, 128, 1, bias=False), nn.BatchNorm2d(128), nn.ReLU(inplace=True))
        self.res_conv1 = nn.Conv2d(128, 128, 3, padding=1, bias=False)
        self.res_bn1 = nn.BatchNorm2d(128)
        self.res_conv2 = nn.Conv2d(128, 128, 3, padding=1, bias=False)
        self.res_bn2 = nn.BatchNorm2d(128)
        self.gap = nn.AdaptiveAvgPool2d(1)
        self.classifier = nn.Sequential(nn.Flatten(), nn.Linear(128, 128), nn.ReLU(), nn.Dropout(0.5), nn.Linear(128, num_classes))

    def forward(self, x):
        edge_map = self.sobel(x)
        img_feat = self.image_branch(x)
        edge_feat = self.edge_branch(edge_map)
        fused = torch.cat([img_feat, edge_feat], dim=1)
        fused = self.fusion(fused)
        identity = fused
        out = self.res_conv1(fused)
        out = self.res_bn1(out)
        out = F.relu(out)
        out = self.res_conv2(out)
        out = self.res_bn2(out)
        out += identity
        out = F.relu(out)
        out = self.gap(out)
        return self.classifier(out)


class DualPathNet(nn.Module):
    def __init__(self, num_classes=2):
        super().__init__()
        self.spatial = CNNBranch(3, 64)
        self.frequency = FrequencyBranch(3, 64)
        self.gap = nn.AdaptiveAvgPool2d(1)
        self.head = nn.Sequential(nn.Flatten(), nn.Linear(64 * 2, 128), nn.ReLU(), nn.Dropout(0.3), nn.Linear(128, num_classes))

    def forward(self, x):
        s = self.spatial(x)
        f = self.frequency(x)
        s = self.gap(s)
        f = self.gap(f)
        x = torch.cat([s.flatten(1), f.flatten(1)], dim=1)
        return self.head(x)


class DilatedAortaNet(nn.Module):
    def __init__(self, num_classes=2):
        super().__init__()
        self.stem = nn.Sequential(nn.Conv2d(3, 32, 3, padding=1, bias=False), nn.BatchNorm2d(32), nn.ReLU(inplace=True))
        self.block1 = nn.Sequential(nn.Conv2d(32, 64, 3, padding=2, dilation=2, bias=False), nn.BatchNorm2d(64), nn.ReLU(inplace=True))
        self.block2 = nn.Sequential(nn.Conv2d(64, 128, 3, padding=4, dilation=4, bias=False), nn.BatchNorm2d(128), nn.ReLU(inplace=True))
        self.pool = nn.AdaptiveAvgPool2d(1)
        self.classifier = nn.Sequential(nn.Flatten(), nn.Linear(128, 64), nn.ReLU(), nn.Dropout(0.3), nn.Linear(64, num_classes))

    def forward(self, x):
        x = self.stem(x)
        x = self.block1(x)
        x = self.block2(x)
        x = self.pool(x)
        return self.classifier(x)


def build_dataloaders(dataset_root, batch_size, limit=None):
    train_transform = transforms.Compose([transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)), transforms.RandomHorizontalFlip(), transforms.RandomRotation(10), transforms.ToTensor(), transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])])
    test_transform = transforms.Compose([transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)), transforms.ToTensor(), transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])])

    train_dataset = datasets.ImageFolder(root=str(dataset_root / "Train"), transform=train_transform)
    val_dataset = datasets.ImageFolder(root=str(dataset_root / "Validation"), transform=test_transform)

    if limit:
        train_dataset.samples = train_dataset.samples[:limit]
        val_dataset.samples = val_dataset.samples[:max(20, limit // 5)]

    train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True, num_workers=0)
    val_loader = DataLoader(val_dataset, batch_size=batch_size, shuffle=False, num_workers=0)
    return train_loader, val_loader, train_dataset.classes


def train_model(model, train_loader, val_loader, device, epochs, lr, model_name):
    criterion = nn.CrossEntropyLoss()
    optimizer = torch.optim.AdamW(model.parameters(), lr=lr, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode="max", factor=0.5, patience=1)
    best_acc = 0.0
    best_state = None
    for epoch in range(epochs):
        model.train()
        running_loss = 0.0
        correct = 0
        total = 0
        for images, labels in train_loader:
            images, labels = images.to(device), labels.to(device)
            optimizer.zero_grad()
            outputs = model(images)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()
            running_loss += loss.item()
            preds = outputs.argmax(dim=1)
            correct += (preds == labels).sum().item()
            total += labels.size(0)
        train_acc = 100.0 * correct / max(total, 1)

        model.eval()
        val_correct = 0
        val_total = 0
        with torch.no_grad():
            for images, labels in val_loader:
                images, labels = images.to(device), labels.to(device)
                outputs = model(images)
                preds = outputs.argmax(dim=1)
                val_correct += (preds == labels).sum().item()
                val_total += labels.size(0)
        val_acc = 100.0 * val_correct / max(val_total, 1)
        scheduler.step(val_acc)
        if val_acc > best_acc:
            best_acc = val_acc
            best_state = {k: v.cpu().clone() for k, v in model.state_dict().items()}
        print(f"Epoch {epoch + 1}/{epochs} | train_acc={train_acc:.2f}% | val_acc={val_acc:.2f}%")

    if best_state is None:
        best_state = {k: v.cpu().clone() for k, v in model.state_dict().items()}

    torch.save(best_state, MODEL_DIR / f"{model_name}.pth")
    print(f"Saved checkpoint: {MODEL_DIR / f'{model_name}.pth'}")
    return best_state


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--epochs", type=int, default=EPOCHS)
    parser.add_argument("--batch-size", type=int, default=BATCH_SIZE)
    parser.add_argument("--lr", type=float, default=LEARNING_RATE)
    parser.add_argument("--limit", type=int, default=None)
    parser.add_argument("--dataset-root", type=str, default=str(DATASET_ROOT))
    args = parser.parse_args()

    set_seed(42)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print("Device:", device)

    train_loader, val_loader, class_names = build_dataloaders(Path(args.dataset_root), args.batch_size, limit=args.limit)
    print("Classes:", class_names)

    models = {
        "aortaformer": AortaFormer(num_classes=NUM_CLASSES),
        "dualpathnet": DualPathNet(num_classes=NUM_CLASSES),
        "dilatedaortanet": DilatedAortaNet(num_classes=NUM_CLASSES),
        "frequencyfusionnet": FrequencyFusionNet(num_classes=NUM_CLASSES),
        "edgeawarenet": EdgeAwareNet(num_classes=NUM_CLASSES),
    }

    for name, model in models.items():
        print(f"Training {name} for {args.epochs} epochs")
        model = model.to(device)
        train_model(model, train_loader, val_loader, device, args.epochs, args.lr, name)


if __name__ == "__main__":
    main()
