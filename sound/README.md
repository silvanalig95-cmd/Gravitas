# Sounds for Gravitas

The sounds are made on your own computer: ComfyUI makes them with Stable Audio 3, and you choose the takes the game uses.

## Once: get ComfyUI ready

1. **Update ComfyUI.** Stable Audio 3 needs version 0.22 or newer.
   - The desktop program: menu, then Help, then Check for Updates.
   - The portable version: close it and double-click `update\update_comfyui.bat` in its folder.
2. **Load three files** and put them where the table says. No account is needed.

| File | Size | For | Folder |
|---|---|---|---|
| [stable_audio_3_small_sfx.safetensors](https://huggingface.co/Comfy-Org/stable-audio-3/resolve/main/checkpoints/stable_audio_3_small_sfx.safetensors?download=true) | 2.3 GB | effects | `ComfyUI\models\checkpoints` |
| [stable_audio_3_medium.safetensors](https://huggingface.co/Comfy-Org/stable-audio-3/resolve/main/checkpoints/stable_audio_3_medium.safetensors?download=true) | 9.2 GB | ambience and music | `ComfyUI\models\checkpoints` |
| [t5gemma_b_b_ul2.safetensors](https://huggingface.co/Comfy-Org/stable-audio-3/resolve/main/text_encoders/t5gemma_b_b_ul2.safetensors?download=true) | 1.2 GB | needed by both | `ComfyUI\models\text_encoders` |

3. **Start ComfyUI** and wait until its page is open. No workflow has to be loaded there.

You can begin with the first and the last file. Ambience and music are left out until the large one is there.

## Making sounds

1. Double-click `sound\Make Sounds.cmd`. It finds ComfyUI, says which files are missing, and shows a menu.
2. Choose **1, The trial**: 17 sounds, with 2 or 3 takes of each. You can close the window at any time and start again later; nothing is made twice.
3. A page opens in the browser. Listen, mark the best take of each sound, and press **Copy my picks**. Leave a sound unmarked if no take is good.
4. Back in the black window choose **7, Keep my picks**, paste the line, and press Enter.
5. Sync with GitHub Desktop. Only the sounds you picked are uploaded (`sound\picked`), not all the takes (`sound\incoming`).

**If a sound is bad,** choose 5 for more takes of it, or say what is wrong with it: then its words are changed in `sounds.json`.

## For whoever works on this

- `sounds.json`: every sound (96), with its model, length, number of takes, seed, and words. `trial` marks the first trial.
- `Make-Sounds.ps1` sends one job after another (`CheckpointLoaderSimple`, `CLIPLoader` of the type `stable_audio`, `EmptyLatentAudio`, `KSampler`
  with 8 steps, cfg 1, `lcm`, `simple`, `VAEDecodeAudio`, `SaveAudio`). These are the settings of ComfyUI's own template for Stable Audio 3 Medium.
  At cfg 1 negative words have no effect, so there are none.
- It was tested against a stand-in for ComfyUI, not against the real program.
- The model tends to leave silence at the end of short effects, so the picked files are trimmed, brought to one loudness, and turned into small
  files before the game plays them.
