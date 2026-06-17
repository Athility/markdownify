import os
import uuid
import traceback
from flask import Flask, request, jsonify, send_from_directory
from markitdown import MarkItDown

app = Flask(__name__, static_folder='static', static_url_path='')

import tempfile

# Configure upload folder outside workspace directory so Live Server doesn't reload
UPLOAD_FOLDER = os.path.join(tempfile.gettempdir(), 'markitdown_uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Initialize MarkItDown instance
# Note: MarkItDown can be configured with LLM capabilities if desired, but
# for standard conversion, a simple instance is fast and doesn't require API keys.
markitdown_client = MarkItDown()

@app.after_request
def add_cors_headers(response):
    response.headers.add("Access-Control-Allow-Origin", "*")
    response.headers.add("Access-Control-Allow-Headers", "*")
    response.headers.add("Access-Control-Allow-Methods", "POST, OPTIONS")
    return response

@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')

@app.route('/api/convert', methods=['POST', 'OPTIONS'])
def convert_file():
    if request.method == 'OPTIONS':
        return '', 204
    if 'file' not in request.files:
        return jsonify({
            'success': False,
            'error': 'No file part in the request'
        }), 400
        
    uploaded_file = request.files['file']
    if uploaded_file.filename == '':
        return jsonify({
            'success': False,
            'error': 'No selected file'
        }), 400
        
    original_filename = uploaded_file.filename
    # Secure filename and generate a unique temporary name to avoid conflicts
    file_ext = os.path.splitext(original_filename)[1]
    temp_filename = f"{uuid.uuid4()}{file_ext}"
    temp_filepath = os.path.join(UPLOAD_FOLDER, temp_filename)
    
    try:
        # Save file to temporary workspace path
        uploaded_file.save(temp_filepath)
        
        # Convert file to markdown
        # markitdown supports various files: pdf, docx, pptx, xlsx, html, zip, images, etc.
        result = markitdown_client.convert(temp_filepath)
        
        markdown_content = result.text_content
        
        # Clean up temp file
        if os.path.exists(temp_filepath):
            os.remove(temp_filepath)
            
        return jsonify({
            'success': True,
            'filename': original_filename,
            'markdown': markdown_content,
            'message': 'File converted successfully'
        })
        
    except Exception as e:
        # Clean up temp file in case of failure
        if os.path.exists(temp_filepath):
            os.remove(temp_filepath)
            
        tb = traceback.format_exc()
        print(f"Error during conversion: {tb}")
        
        return jsonify({
            'success': False,
            'filename': original_filename,
            'error': str(e),
            'traceback': tb
        }), 500

if __name__ == '__main__':
    # Run server on port 5000 (accessible locally)
    print("Starting MarkItDown Backend Server...")
    app.run(host='127.0.0.1', port=5000, debug=True)
