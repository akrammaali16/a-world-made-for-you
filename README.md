# Lily 3D website — Blender workflow

This project separates the flower model from the website:
- `blender/create_flower.py`: run inside Blender to create the detailed flower and export `assets/pink-lily.glb`.
- `index.html`, `style.css`, `script.js`: website that loads and animates the exported 3D model.

## Step 1 — Create the 3D flower
1. Install Blender (free): https://www.blender.org/download/
2. Open Blender.
3. Go to the **Scripting** workspace.
4. Open `blender/create_flower.py`.
5. Press **Run Script**.
6. The script exports `assets/pink-lily.glb` inside this project folder.

## Step 2 — Run the website
1. Open the project folder in VS Code.
2. Start `index.html` with the Live Server extension.
3. Keep internet enabled (Three.js is loaded from jsDelivr).

Important: Blender is not installed in the generation environment, so this package includes the Blender scene-generation script, not a pre-rendered `.blend` or `.glb`. Run the script in Blender to produce the actual model.
