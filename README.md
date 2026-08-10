# Aortic Enlargement AI Web App

## Run the backend

From the project root:

```bash
python backend/app.py
```

The Flask API will start on http://localhost:5001.

## Run the frontend

From the frontend folder:

```bash
cd frontend
npm run dev
```

Then open the Vite URL shown in the terminal.

## Train the five models

If you want to retrain the five architectures for 50 epochs from the local dataset:

```bash
python backend/train_models.py --epochs 50
```

This will save model checkpoints into backend/models/.
