# To-Do List Application — Week 2 (Codomax)

A clean, responsive To-Do List web application built with vanilla **HTML**, **CSS**, and **JavaScript**. Tasks are automatically saved in the browser using `localStorage`, so they stay intact even after refreshing or closing the tab.

## Features

- **Add tasks** via the input box and Add button (or press `Enter`)
- **Complete / undo tasks** using the circular checkbox or by clicking the task text
- **Edit tasks inline** by clicking the edit icon or double-clicking a task
- **Delete tasks** with smooth removal animation
- **Persistent storage** using browser `localStorage`
- **Filter tasks** by All, Active, or Done, with live counts and a progress bar
- **Clear completed tasks** in one click
- **Light & dark mode** toggle (preference saved locally)
- **Accessible & responsive** across desktop and mobile screens

## Project Structure

```text
todo/
├── index.html   # App layout and semantic markup
├── style.css    # Responsive design, themes, and animations
├── script.js    # Task state, DOM rendering, and localStorage logic
└── README.md    # Project overview and usage
```

## How to Run

1. Open the `todo/` folder in VS Code (or your file explorer).
2. Double-click `index.html` to open it in any browser, or run it with the **Live Server** extension in VS Code.

## Built With

- HTML5
- CSS3 (Custom Properties, Flexbox, Keyframe Animations)
- Vanilla JavaScript (ES6+, `localStorage` API)
