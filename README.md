<h1 align="center">PREP: Predictive Polymorphic Memory<br>for Long-form Egocentric Videos</h1>

<p align="center">
  <a href="https://prep.insait.ai"><img alt="Project page" src="https://img.shields.io/badge/%F0%9F%8C%90%20Project-Page-3d4fd6"></a>
  <a href="https://arxiv.org/abs/2611.37686"><img alt="arXiv" src="https://img.shields.io/badge/arXiv-2611.37686-b31b1b"></a>
  <img alt="Code" src="https://img.shields.io/badge/Code-coming%20soon-f5a524">
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/License-Apache%202.0-blue"></a>
</p>

<p align="center">
  <a href="https://insait.ai/lorenzo-venturoli/">Lorenzo Venturoli</a><sup>1</sup>,
  <a href="https://vision.insait.ai/people/nikola-popovic/">Nikola Popovic</a><sup>1</sup>,
  <a href="https://alessiotonioni.github.io/">Alessio Tonioni</a><sup>2</sup>,
  <a href="https://xianyongqin.github.io/">Yongqin Xian</a><sup>2</sup>,
  <a href="https://vision.insait.ai/people/luc-van-gool/">Luc Van Gool</a><sup>1</sup>,
  <a href="https://federicotombari.github.io/">Federico Tombari</a><sup>2</sup>,
  <a href="https://insait.ai/dr-danda-paudel/">Danda Pani Paudel</a><sup>1</sup><br>
  <sup>1</sup>INSAIT, Sofia University "St. Kliment Ohridski" &nbsp;&nbsp; <sup>2</sup>Google
</p>

<p align="center">
  <a href="https://prep.insait.ai"><img src="assets/teaser.jpg" alt="PREP: one memory for any long video. The memory of a week of egocentric video drawn as a tree: thousands of single moments (blue) around general notes (orange)." width="100%"></a>
</p>

## Overview

Questions about long egocentric videos often hinge on what happened, who was involved, when and where, minutes or hours earlier. Existing memory methods are specialized: episodic methods lose visual and spatial detail, spatial methods ignore events and time, and none holistically outperforms a general-purpose vision-language model. Most cannot process streaming video, or need hundreds of megabytes per hour.

**PREP** is a streaming memory framework with two branches, built entirely from training-free VLM agents:

- **Polymorphic branch**: the memory is an evolving tree of short text notes, from one-time events to abstract routines.
- **Predictive branch**: before writing, it poses challenges about each incoming clip, answers them from memory alone, and forwards what the memory got wrong or missed. The polymorphic branch then incorporates the missing information or reinforces what it already knew.

Each 30-second clip is read once and thrown away:

1. **Challenge.** A challenger sees the new clip and asks questions about it.
2. **Predict.** A predictor answers them from the memory alone, without seeing the clip.
3. **Update.** An updater writes only what the prediction missed.
4. **Reorganize.** A reorganizer rereads the memory and writes general notes above the moments they summarize.
5. **Answer.** Days later, an answerer reads only the notes: no past frame is kept.

<p align="center">
  <img src="assets/structures.png" alt="Four models (Qwen3.8-27B, Gemini 4 Argon, Gemma 4 31B, Nemotron 3.5) build a memory of the same week. Each finds its own shape: different node kinds (day, theme, habits, activity, episode, talk, moment, person, objects, fact) and links between them." width="100%">
</p>
<p align="center"><em>Four models build a memory of the same week. Each finds its own shape.</em></p>

## Results

PREP is the best memory method on five episodic and spatial egocentric benchmarks: EgoLifeQA, MM-Lifelong, MultiHop-EgoQA, UCS-Bench and Beyond3D. It runs about 6× faster than real time on one GPU and stores 0.93 MB of text per hour of video.

| Method | EgoLifeQA | MM-Lifelong | MultiHop-EgoQA<br>IoU@0.3 | MultiHop-EgoQA<br>Score | UCS<br>LEDGER's | UCS<br>All | Beyond3D | Macro |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Qwen3.8-27B (no memory) | 36.6 | 20.0 | 32.0 | 3.64 | 47.9 | 50.4 | 52.3 | 38.3 |
| GEB<sup>*</sup> | 72.0 | 36.8<sup>a</sup> | 25.9 | 3.11 | – | – | – | – |
| MERIT | 70.8 | 34.0 | 17.0 | 3.19 | 41.0 | 42.8 | 52.4 | 43.4 |
| MAGIC-Video | 71.2 | 34.0 | 15.1 | 3.73 | 44.6 | 48.6 | 55.8 | 44.9 |
| WorldMM | 66.8 | 32.4 | 21.5 | 3.22 | 40.7 | 44.2 | 47.4 | 42.5 |
| DirectMe | 30.0 | 2.2 | 7.2 | 3.08 | 39.8<sup>*</sup> | 50.5<sup>*</sup> / 42.1 | 34.8 | 23.3 |
| LEDGER | 30.8 | 9.2 | 12.8 | 2.56 | 46.3<sup>*</sup> | – | 34.4 | – |
| **PREP (ours)** | **74.5** | **47.8** | **42.1** | **4.52** | **50.8** | **53.6** | **62.5** | **56.0** |

<sub>Accuracy (%) for EgoLifeQA and UCS; judged score (%) for MM-Lifelong; IoU@0.3 (%) and judged answer score (0–10) for MultiHop-EgoQA; average over eight question types for Beyond3D. Macro averages the five benchmarks. Judged metrics use gpt-oss-120b, or GPT-5 where marked <sup>a</sup>. <sup>*</sup> Number taken from the method's paper; all others are our runs. UCS "LEDGER's" is the subset LEDGER released; DirectMe on UCS shows its released result and our best run.</sub>

Interactive examples, the memory of a full week, ablations and a three-minute video are on the [project page](https://prep.insait.ai); details are in the [paper](https://arxiv.org/abs/2611.37686).

## Code

The code is coming soon. Stay tuned!

## Citation

```bibtex
@misc{venturoli2026prep,
  title         = {PREP: Predictive Polymorphic Memory for Long-form Egocentric Videos},
  author        = {Lorenzo Venturoli and Nikola Popovic and Alessio Tonioni and Yongqin Xian and Luc Van Gool and Federico Tombari and Danda Pani Paudel},
  year          = {2026},
  eprint        = {2611.37686},
  archivePrefix = {arXiv},
  primaryClass  = {cs.CV},
  url           = {https://arxiv.org/abs/2611.37686}
}
```

## License

Apache License 2.0, see [LICENSE](LICENSE).
