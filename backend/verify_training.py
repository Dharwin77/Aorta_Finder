import importlib.util

spec = importlib.util.spec_from_file_location('tm', 'e:/SEM 7/backend/train_models.py')
tm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(tm)

train_loader, val_loader, classes = tm.build_dataloaders(tm.DATASET_ROOT, batch_size=4, limit=40)
models = [
    ('dualpathnet', tm.DualPathNet(num_classes=tm.NUM_CLASSES)),
    ('dilatedaortanet', tm.DilatedAortaNet(num_classes=tm.NUM_CLASSES)),
    ('frequencyfusionnet', tm.FrequencyFusionNet(num_classes=tm.NUM_CLASSES)),
    ('edgeawarenet', tm.EdgeAwareNet(num_classes=tm.NUM_CLASSES)),
]

for name, model in models:
    print(f'Running {name} for 1 epoch with limit=40')
    model = model.to('cpu')
    tm.train_model(model, train_loader, val_loader, 'cpu', 1, tm.LEARNING_RATE, name)
    print(f'Finished {name}')
