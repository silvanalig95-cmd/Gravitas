"""What the Python of ComfyUI has: asked by Set-Up-Voices.ps1. It changes nothing, and writes one line of JSON after the word FOUND.

look.py packages <a,b,c>              which of these are missing, the versions of all that are there, and the graphics card
look.py torch                         whether torch is there, and pip (a quick look)
look.py addon <ComfyUI> <the add-on>  whether the add-on's own program can be read with what is installed
"""
import importlib.metadata as meta, importlib.util, json, os, sys, traceback

out = {"python": sys.version.split()[0]}
if sys.argv[1] == "torch":
    out["there"], out["pip"] = (importlib.util.find_spec(n) is not None for n in ("torch", "pip"))
elif sys.argv[1] == "packages":
    out["missing"] = [n for n in sys.argv[2].split(",") if importlib.util.find_spec(n) is None]
    out["frozen"] = sorted({f"{d.metadata['Name']}=={d.version}" for d in meta.distributions() if d.metadata["Name"] and d.version})
    try:
        import torch
        out["torch"] = torch.__version__
        if torch.cuda.is_available():
            card = torch.cuda.get_device_properties(0)
            out["card"], out["memory"] = card.name, card.total_memory
    except Exception as e:
        out["fault"] = str(e)
else:
    comfy, addon = sys.argv[2:4]
    sys.argv = sys.argv[:1]  # ComfyUI reads the words after its own name
    sys.path[:0] = [comfy, os.path.join(addon, "src")]
    try:
        import voxcpm
        from voxcpm.model.voxcpm2 import VoxCPM2Model
        out["ok"] = True
    except Exception as e:
        out["fault"] = f"{type(e).__name__}: {e}"
        traceback.print_exc()
print("FOUND " + json.dumps(out))
