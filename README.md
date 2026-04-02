# 🔮 VisionSync — Real-Time Object Detection System

> A browser-based AI system that performs **real-time object detection** — all running locally in your browser using TensorFlow.js. No server, no cloud, no data leaves your device.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)
![TensorFlow.js](https://img.shields.io/badge/TensorFlow.js-4.x-FF6F00?style=flat-square&logo=tensorflow)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## 📌 Problem Statement

Traditional object detection systems require powerful backend servers for inference, introducing latency and privacy concerns. **VisionSync** solves this by running the **COCO-SSD** model entirely in the browser to detect 80 classes of everyday objects at high speed.

---

## 🎯 Features

### 🔍 Real-Time Object Detection
| Feature | Description |
|---------|-------------|
| Live Detection | COCO-SSD model (mobilenet_v2) detects 80 object classes |
| Bounding Boxes | Rounded boxes with corner accents and per-class colours |
| Label Chips | Pill-shaped labels showing class name + confidence % |
| Dashboard | Live stats: objects detected, unique classes, top detection, confidence |
| Class Breakdown | Animated horizontal bar chart showing class distribution |

### 🔔 Smart Alert System
| Feature | Description |
|---------|-------------|
| Object Watchlist | Configure which objects trigger alerts (e.g., cell phone, knife, scissors) |
| Audio Alerts | Web Audio API beep when watchlist objects detected |
| Alert History | Scrollable timestamped log of all triggered alerts |
| Toggle Switch | Enable/disable alerts on the fly |

### 🎨 UI/UX
| Feature | Description |
|---------|-------------|
| Dark Theme | Futuristic design with glassmorphism and gradient accents |
| Responsive Layout | Works on desktop, tablet, and mobile |
| FPS Counter | Live frames-per-second display |
| LIVE Indicator | Pulsing red dot when camera is active |
| Camera Switch | Toggle between front and back cameras |
| Loading States | Spinner with model loading progress messages |
| Privacy-First | All processing on-device, no data sent anywhere |

---

## 🏗️ System Architecture

```
┌──────────────┐
│   Webcam     │
│ (getUserMedia)│
└──────┬───────┘
       │ Video Stream
       ▼
┌──────────────────────────────────────────────────┐
│                  Browser (Client-Side)            │
│                                                    │
│  ┌─────────────┐                                   │
│  │  COCO-SSD   │                                   │
│  │  Model      │                                   │
│  └──────┬──────┘                                   │
│         │                                          │
│         ▼                                          │
│  ┌─────────────┐                                   │
│  │  Object     │                                   │
│  │  Predictions│                                   │
│  └──────┬──────┘                                   │
│         │                                          │
│         ▼                                          │
│  ┌─────────────────────────────────────────────┐ │
│  │            Canvas Overlay                    │ │
│  │  • Bounding boxes                           │ │
│  │  • Label chips                              │ │
│  └─────────────────────────────────────────────┘ │
│         │                                          │
│         ▼                                          │
│  ┌─────────────┐                                   │
│  │  Dashboard  │                                   │
│  │  Stats      │                                   │
│  └─────────────┘                                   │
│                                                    │
│  ┌─────────────────────────────────────────────┐ │
│  │       Smart Alert System (Watchlist)         │ │
│  │  • Audio beep  • Alert history  • Toggle    │ │
│  └─────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────┘
```

---

## ⚙️ Tech Stack

| Technology | Version | Purpose |
|-----------|---------|---------|
| **React** | 19 | UI component framework |
| **Vite** | 8 | Build tool & dev server (fast HMR) |
| **TensorFlow.js** | 4.x | ML inference engine in the browser |
| **COCO-SSD** | mobilenet_v2 | Pre-trained object detection (80 classes) |
| **HTML5 Canvas** | — | Real-time overlay rendering |
| **Web Audio API** | — | Alert sound generation |
| **CSS3** | — | Custom design system with variables & animations |
| **Google Fonts** | Inter + JetBrains Mono | Modern typography |

> ⚠️ **No backend required.** Everything runs in the browser.

---

## 📁 Project Structure

```
visionsync/
├── index.html                          # Entry HTML with SEO meta tags
├── package.json                        # Dependencies & scripts
├── vite.config.js                      # Vite configuration
└── src/
    ├── main.jsx                        # React root mount
    ├── index.css                       # Global design system (tokens, animations)
    ├── App.jsx                         # Main layout & state orchestration
    ├── App.css                         # Grid layout, header, footer, responsive
    │
    ├── components/
    │   ├── Camera.jsx                  # Webcam + object detection loop
    │   ├── Camera.css                  # Viewport, badges, loading/error states
    │   ├── Dashboard.jsx               # Object detection stats & breakdown
    │   ├── Dashboard.css               # Stats grid, bar charts
    │   ├── AlertPanel.jsx              # Watchlist management & alert history
    │   └── AlertPanel.css              # Toggle switch, tags, alert items
    │
    └── utils/
        ├── draw.js                     # Canvas rendering (bounding boxes, labels)
        └── alerts.js                   # Object watchlist alert logic + audio
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** 18+ installed
- A device with a **webcam**
- A modern browser (Chrome, Edge, Firefox)

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd visionsync

# Install dependencies
npm install

# Start the development server
npm run dev
```

### Usage

1. Open `http://localhost:5173` in your browser
2. Click **▶ Start Detection**
3. Allow camera permissions when prompted
4. **Objects** appear with bounding boxes and labels in real-time
5. Monitor real-time stats in the **Dashboard**

---

## 🔄 Core Logic Flow

```
1. Load COCO-SSD model (mobilenet_v2)
2. Start webcam (getUserMedia)
3. Capture video frame
4. Run inference
5. Process results:
   a. Draw bounding boxes on canvas
   b. Display label chips with confidence
   c. Check watchlist for matches
   d. Trigger audio alerts if needed
6. Update React UI (Dashboard + Alerts)
7. Repeat from step 3 (requestAnimationFrame loop)
```

---

## 📊 COCO-SSD Detectable Objects (80 Classes)

The COCO-SSD model can detect the following **80 object classes** in real-time:

| # | Category | Objects |
|---|----------|---------|
| 1 | **People** | person |
| 2–9 | **Vehicles** | bicycle, car, motorcycle, airplane, bus, train, truck, boat |
| 10–13 | **Traffic** | traffic light, fire hydrant, stop sign, parking meter |
| 14–23 | **Animals** | bird, cat, dog, horse, sheep, cow, elephant, bear, zebra, giraffe |
| 24–28 | **Accessories** | backpack, umbrella, handbag, tie, suitcase |
| 29–38 | **Sports** | frisbee, skis, snowboard, sports ball, kite, baseball bat, baseball glove, skateboard, surfboard, tennis racket |
| 39–45 | **Kitchen** | bottle, wine glass, cup, fork, knife, spoon, bowl |
| 46–55 | **Food** | banana, apple, sandwich, orange, broccoli, carrot, hot dog, pizza, donut, cake |
| 56–62 | **Furniture** | chair, couch, potted plant, bed, dining table, toilet, bench |
| 63–68 | **Electronics** | tv, laptop, mouse, remote, keyboard, cell phone |
| 69–73 | **Appliances** | microwave, oven, toaster, sink, refrigerator |
| 74–80 | **Other** | book, clock, vase, scissors, teddy bear, hair drier, toothbrush |

---

## 🚨 Known Limitations & Risks

| Risk | Mitigation |
|------|-----------|
| Slow on low-end devices | Uses `mobilenet_v2` for efficiency; FPS throttled to ~22 |
| Webcam permission denied | Clear error message shown |
| Model loading delay | Progressive loading messages shown |
| Poor lighting | Detections may be less accurate in low light |

---

## 🎓 Viva Questions & Answers

| Question | Answer |
|----------|--------|
| **Why TensorFlow.js?** | Runs models entirely in the browser — no server needed, zero latency, full privacy |
| **Why COCO-SSD?** | Pre-trained on 80 common objects, optimised for real-time inference |
| **What is mobilenet_v2?** | A lightweight deep learning architecture designed for mobile and web browsers |
| **How does the alert system work?** | It compares detection results against a user-defined watchlist and plays a sound on match |

---

## 📜 License

MIT License

---

<p align="center">
  <strong>VisionSync</strong> — Real-Time Object Detection System<br/>
  Built with ❤️ using React, TensorFlow.js & COCO-SSD
</p>
