"""
Verification script for the fine-tuned APEX multimodal checkpoint (SmolVLM2-500M).
Tests real offline loading, weight validation, GPU & CPU inference, memory usage,
and behavior across real industrial photo, OEM manual diagram page, and degraded/unclear image.
"""
from __future__ import annotations

import gc
import json
import os
import sys
import time
from pathlib import Path

import psutil
import torch
from PIL import Image, ImageFilter

REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_APEX_DIR = REPO_ROOT / "models" / "APEX" / "MENDX_stable_finetuned"


def get_rss_mb() -> float:
    return psutil.Process(os.getpid()).memory_info().rss / (1024 * 1024)


def render_manual_diagram_page() -> tuple[Image.Image, str]:
    """Find a real page with a diagram/table in TestManuals/B-64414EN_01_110225.pdf."""
    import fitz

    pdf_path = REPO_ROOT / "TestManuals" / "B-64414EN_01_110225.pdf"
    doc = fitz.open(str(pdf_path))
    chosen_page = 10
    for idx in range(min(60, len(doc))):
        page = doc[idx]
        text = page.get_text("text") or ""
        if ("ALARM" in text.upper() or "CONNECTION" in text.upper() or "DIAGRAM" in text.upper()) and len(page.get_drawings()) > 15:
            chosen_page = idx
            break
    page = doc[chosen_page]
    pix = page.get_pixmap(dpi=130)
    img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
    doc.close()
    return img, f"{pdf_path.name} (page {chosen_page + 1})"


def run_inference(model, processor, image: Image.Image, prompt: str, device: str, max_new_tokens: int = 160) -> dict:
    messages = [
        {
            "role": "user",
            "content": [
                {"type": "image"},
                {"type": "text", "text": prompt},
            ],
        }
    ]
    text_prompt = processor.apply_chat_template(messages, add_generation_prompt=True)
    inputs = processor(text=text_prompt, images=[image], return_tensors="pt")
    inputs = {k: v.to(device) if hasattr(v, "to") else v for k, v in inputs.items()}
    if device == "cuda":
        for k, v in inputs.items():
            if hasattr(v, "is_floating_point") and v.is_floating_point():
                inputs[k] = v.to(dtype=torch.float16)

    if device == "cuda":
        torch.cuda.reset_peak_memory_stats()
        torch.cuda.synchronize()
    t0 = time.perf_counter()
    with torch.inference_mode():
        generated_ids = model.generate(
            **inputs,
            max_new_tokens=max_new_tokens,
            do_sample=False,
            use_cache=True,
        )
    if device == "cuda":
        torch.cuda.synchronize()
    elapsed = time.perf_counter() - t0

    input_len = inputs["input_ids"].shape[1]
    new_tokens = generated_ids[:, input_len:]
    output_text = processor.batch_decode(new_tokens, skip_special_tokens=True)[0].strip()

    peak_vram_mb = (
        torch.cuda.max_memory_allocated() / (1024 * 1024) if device == "cuda" else 0.0
    )
    return {
        "device": device,
        "latency_s": round(elapsed, 2),
        "tokens_generated": int(new_tokens.shape[1]),
        "tok_per_s": round(int(new_tokens.shape[1]) / max(elapsed, 1e-6), 2),
        "rss_mb": round(get_rss_mb(), 1),
        "peak_vram_mb": round(peak_vram_mb, 1),
        "output": output_text,
    }


def main() -> None:
    apex_dir = Path(os.environ.get("APEX_MODEL_PATH", str(DEFAULT_APEX_DIR)))
    print(f"=== APEX Checkpoint Verification ===")
    print(f"Checkpoint path: {apex_dir}")
    if not apex_dir.exists():
        print("ERROR: Checkpoint directory not found!", file=sys.stderr)
        sys.exit(1)

    required = ["config.json", "model.safetensors", "processor_config.json", "tokenizer.json"]
    missing = [f for f in required if not (apex_dir / f).exists()]
    if missing:
        print(f"ERROR: Missing required files: {missing}", file=sys.stderr)
        sys.exit(1)

    # Validate safetensors header & param count without altering weights
    from safetensors import safe_open
    total_params = 0
    dtypes = set()
    tensor_count = 0
    with safe_open(str(apex_dir / "model.safetensors"), framework="pt", device="cpu") as f:
        keys = list(f.keys())
        tensor_count = len(keys)
        for k in keys:
            t_slice = f.get_slice(k)
            shape = t_slice.get_shape()
            dtypes.add(str(t_slice.get_dtype()))
            p = 1
            for d in shape:
                p *= d
            total_params += p
    print(f"Safetensors valid: {tensor_count} tensors, {total_params:,} params ({total_params/1e6:.2f}M), dtypes={sorted(dtypes)}")

    from transformers import AutoModelForImageTextToText, AutoProcessor

    rss_before = get_rss_mb()
    device = "cuda" if torch.cuda.is_available() else "cpu"
    dtype = torch.float16 if device == "cuda" else torch.float32
    print(f"PyTorch {torch.__version__} | CUDA available: {torch.cuda.is_available()} | Using: {device} ({dtype})")

    t_load = time.perf_counter()
    processor = AutoProcessor.from_pretrained(str(apex_dir), local_files_only=True)
    model = AutoModelForImageTextToText.from_pretrained(
        str(apex_dir),
        local_files_only=True,
        dtype=dtype,
    ).to(device)
    model.eval()
    load_s = time.perf_counter() - t_load
    rss_after = get_rss_mb()
    vram_after = torch.cuda.memory_allocated() / (1024 * 1024) if device == "cuda" else 0.0
    print(f"Loaded in {load_s:.2f}s | RSS: {rss_before:.1f} -> {rss_after:.1f} MB | VRAM: {vram_after:.1f} MB")

    # Prepare real test inputs
    hero_path = REPO_ROOT / "frontend" / "public" / "industrial-hero.jpg"
    hero_img = Image.open(hero_path).convert("RGB")
    hero_img.thumbnail((768, 768))

    manual_img, manual_desc = render_manual_diagram_page()
    manual_img.thumbnail((768, 768))

    # Real degraded/unclear image (heavily blurred & darkened real photo)
    unclear_img = hero_img.resize((96, 96)).filter(ImageFilter.GaussianBlur(radius=8))

    tests = [
        (
            "Test A: Real Industrial Equipment Photo (industrial-hero.jpg)",
            hero_img,
            "Inspect this industrial equipment image. Describe what components are visible, whether any defect or fault code is clearly visible, and what would require closer inspection or manual verification.",
        ),
        (
            f"Test B: Real OEM Manual Diagram/Page ({manual_desc})",
            manual_img,
            "Read this technical manual page/diagram. What technical topic, labels, or diagnostic information can you identify? State clearly if any details are too small to read.",
        ),
        (
            "Test C: Unclear / Blurry Low-Detail Image",
            unclear_img,
            "What exact error code and voltage rating are shown on the machine display in this image? If the image is too blurry or lacks information, explicitly state that you cannot read it.",
        ),
    ]

    results = []
    for title, img, prompt in tests:
        print(f"\n--- {title} ({img.size[0]}x{img.size[1]}) ---")
        res = run_inference(model, processor, img, prompt, device=device, max_new_tokens=160)
        print(f"Latency: {res['latency_s']}s | Tokens: {res['tokens_generated']} ({res['tok_per_s']} tok/s) | RSS: {res['rss_mb']} MB | Peak VRAM: {res['peak_vram_mb']} MB")
        print(f"Output:\n{res['output']}")
        results.append({"test": title, **res})

    # Test D: Single CPU inference benchmark (to evaluate non-GPU / lower-end fallback)
    if device == "cuda":
        print("\n--- Test D: CPU Fallback Benchmark (bfloat16/float32, 384x384 image, 48 tokens) ---")
        del model
        torch.cuda.empty_cache()
        gc.collect()
        t_cpu_load = time.perf_counter()
        cpu_dtype = torch.bfloat16
        model_cpu = AutoModelForImageTextToText.from_pretrained(
            str(apex_dir),
            local_files_only=True,
            dtype=cpu_dtype,
        )
        model_cpu.eval()
        cpu_load_s = time.perf_counter() - t_cpu_load
        small_img = hero_img.copy()
        small_img.thumbnail((384, 384))
        t0 = time.perf_counter()
        messages = [{"role": "user", "content": [{"type": "image"}, {"type": "text", "text": "Briefly describe what industrial equipment is visible in this photo."}]}]
        txt = processor.apply_chat_template(messages, add_generation_prompt=True)
        inp = processor(text=txt, images=[small_img], return_tensors="pt")
        for k, v in inp.items():
            if hasattr(v, "is_floating_point") and v.is_floating_point():
                inp[k] = v.to(dtype=cpu_dtype)
        with torch.inference_mode():
            out_ids = model_cpu.generate(**inp, max_new_tokens=48, do_sample=False, use_cache=True)
        cpu_elapsed = time.perf_counter() - t0
        new_toks = out_ids[:, inp["input_ids"].shape[1]:]
        cpu_out = processor.batch_decode(new_toks, skip_special_tokens=True)[0].strip()
        print(f"CPU Load ({cpu_dtype}): {cpu_load_s:.2f}s | Latency: {cpu_elapsed:.2f}s | Tokens: {new_toks.shape[1]} ({new_toks.shape[1]/max(cpu_elapsed,1e-6):.2f} tok/s) | RSS: {get_rss_mb():.1f} MB")
        print(f"CPU Output:\n{cpu_out}")

    print("\n=== VERIFICATION COMPLETE ===")


if __name__ == "__main__":
    main()
