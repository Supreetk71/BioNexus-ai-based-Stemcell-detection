import os
import zipfile

def zip_project(source_dir, output_zip):
    exclude_dirs = {'node_modules', 'venv', '.next', '__pycache__', '.git', '.vscode', 'dist', 'build'}
    exclude_extensions = {'.pyc', '.pyo', '.pyd', '.DS_Store'}

    with zipfile.ZipFile(output_zip, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(source_dir):
            # Modify dirs in-place to skip excluded directories
            dirs[:] = [d for d in dirs if d not in exclude_dirs]
            
            for file in files:
                if any(file.endswith(ext) for ext in exclude_extensions):
                    continue
                
                file_path = os.path.join(root, file)
                arcname = os.path.relpath(file_path, source_dir)
                zipf.write(file_path, arcname)
                print(f"Zipped: {arcname}")

if __name__ == "__main__":
    # Source: The project root based on previous interactions
    source = r"c:/Users/supre/Downloads/nsrit-main (1)/nsrit-main"
    # Destination: in the artifact directory
    dest = r"c:/Users/supre/.gemini/antigravity/brain/c18bf126-d0d9-470c-a8b7-22b9cfad6935/bionexsus_source_code.zip"
    
    print(f"Zipping from {source} to {dest}...")
    try:
        zip_project(source, dest)
        print("Zip creation complete.")
    except Exception as e:
        print(f"Error: {e}")
