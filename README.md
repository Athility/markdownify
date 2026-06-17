# MarkDownify

MarkDownify is a powerful local web application that converts documents, spreadsheets, presentations, and images to clean, standards-compliant Markdown. It leverages Microsoft's MarkItDown and provides a sleek, modern, "Bento Box" style user interface.

## Features

- **Local Processing**: Runs completely offline using your local machine.
- **Broad File Support**: Supports PDF, DOCX, PPTX, XLSX, HTML, ZIP, JPG, PNG, and more.
- **Batch Conversion**: Upload and convert multiple files simultaneously.
- **Modern UI**: Drag & drop interface, dynamic queue management, and real-time status updates.

## Technical Architecture

The application is split into two parts:
1. **Frontend**: A modern, static web interface (`static/` folder) built with HTML, CSS, and Vanilla JS.
2. **Backend**: A Python Flask server (`app.py`) that handles the file conversions using the `markitdown` library.

> **Note on GitHub Pages Deployment**: 
> The UI is hosted on GitHub Pages, but the conversion functionality requires the Python backend to run. To fully use the tool from the GitHub Pages deployment, you must host the backend API separately and update the frontend `fetch` endpoints to point to your hosted backend URL.

## Getting Started Locally

### Prerequisites
- Python 3.8+
- Node.js (Optional, if using a dev server for the frontend)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/markdownify.git
   cd markdownify
   ```

2. Install the backend dependencies:
   ```bash
   pip install flask markitdown flask-cors
   ```

3. Run the Flask backend:
   ```bash
   python app.py
   ```
   The backend will start running on `http://127.0.0.1:5000`.

4. Open the UI:
   Navigate to `http://127.0.0.1:5000` in your web browser, or use a local dev server to serve the `static/` directory.

## Contributing
Feel free to open issues or submit pull requests with improvements!
