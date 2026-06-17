document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const dropzone = document.getElementById('dropzone');
    const fileInput = document.getElementById('fileInput');
    const queueCount = document.getElementById('queueCount');
    const fileQueue = document.getElementById('fileQueue');
    const emptyQueueState = document.getElementById('emptyQueueState');
    const clearQueueBtn = document.getElementById('clearQueueBtn');
    const convertBtn = document.getElementById('convertBtn');
    const consoleBody = document.getElementById('consoleBody');
    const clearLogsBtn = document.getElementById('clearLogsBtn');
    const resultsList = document.getElementById('resultsList');
    const emptyResultsState = document.getElementById('emptyResultsState');
    const downloadAllBtn = document.getElementById('downloadAllBtn');

    // State
    let queue = [];
    let convertedFiles = [];

    // Helper: Add Terminal Log Line
    function log(message, type = 'info') {
        const time = new Date().toLocaleTimeString();
        const logLine = document.createElement('div');
        logLine.className = `log-line ${type}-msg`;
        logLine.textContent = `[${time}] ${message}`;
        consoleBody.appendChild(logLine);
        consoleBody.scrollTop = consoleBody.scrollHeight;
    }

    // Helper: Format File Size
    function formatBytes(bytes, decimals = 2) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    }

    // Helper: Get File Icon based on extension
    function getFileIcon(filename) {
        const ext = filename.split('.').pop().toLowerCase();
        switch (ext) {
            case 'pdf':
                return 'fa-solid fa-file-pdf';
            case 'docx':
            case 'doc':
                return 'fa-solid fa-file-word';
            case 'xlsx':
            case 'xls':
                return 'fa-solid fa-file-excel';
            case 'pptx':
            case 'ppt':
                return 'fa-solid fa-file-powerpoint';
            case 'png':
            case 'jpg':
            case 'jpeg':
            case 'webp':
            case 'gif':
                return 'fa-solid fa-file-image';
            case 'zip':
                return 'fa-solid fa-file-zipper';
            case 'html':
            case 'htm':
                return 'fa-solid fa-file-code';
            default:
                return 'fa-solid fa-file-lines';
        }
    }

    // Update UI Elements related to the Queue
    function updateQueueUI() {
        queueCount.textContent = queue.length;
        
        if (queue.length === 0) {
            emptyQueueState.style.display = 'flex';
            fileQueue.style.display = 'none';
            clearQueueBtn.disabled = true;
            convertBtn.disabled = true;
        } else {
            emptyQueueState.style.display = 'none';
            fileQueue.style.display = 'flex';
            clearQueueBtn.disabled = false;
            
            // Enable convert button if there are files that are 'pending' or 'failed'
            const hasConvertibleFiles = queue.some(f => f.status === 'pending' || f.status === 'failed');
            convertBtn.disabled = !hasConvertibleFiles;
        }

        // Render queue items
        fileQueue.innerHTML = '';
        queue.forEach((fileObj, index) => {
            const li = document.createElement('li');
            li.className = 'file-item';
            
            let statusBadgeClass = 'status-pending';
            let statusText = 'Pending';
            
            if (fileObj.status === 'converting') {
                statusBadgeClass = 'status-converting';
                statusText = 'Converting';
            } else if (fileObj.status === 'success') {
                statusBadgeClass = 'status-success';
                statusText = 'Completed';
            } else if (fileObj.status === 'failed') {
                statusBadgeClass = 'status-failed';
                statusText = 'Failed';
            }

            li.innerHTML = `
                <div class="file-info">
                    <i class="${getFileIcon(fileObj.file.name)}"></i>
                    <div class="file-details">
                        <div class="file-name" title="${fileObj.file.name}">${fileObj.file.name}</div>
                        <div class="file-size">${formatBytes(fileObj.file.size)}</div>
                    </div>
                </div>
                <div class="file-status">
                    <span class="status-badge ${statusBadgeClass}">${statusText}</span>
                    ${fileObj.status === 'converting' ? '<i class="fa-solid fa-spinner fa-spin text-secondary"></i>' : ''}
                    ${fileObj.status === 'pending' || fileObj.status === 'failed' ? `
                        <button class="btn-remove" data-index="${index}" title="Remove file">
                            <i class="fa-solid fa-xmark"></i>
                        </button>
                    ` : ''}
                </div>
            `;
            fileQueue.appendChild(li);
        });

        // Add event listeners to remove buttons
        document.querySelectorAll('.btn-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.currentTarget.getAttribute('data-index'));
                const removedFile = queue[index].file.name;
                queue.splice(index, 1);
                log(`[QUEUE] Removed "${removedFile}" from conversion queue.`, 'info');
                updateQueueUI();
            });
        });
    }

    // Add Files to Queue
    function addFilesToQueue(files) {
        let addedCount = 0;
        Array.from(files).forEach(file => {
            // Check for duplicates
            const isDuplicate = queue.some(qf => qf.file.name === file.name && qf.file.size === file.size);
            if (!isDuplicate) {
                queue.push({
                    file: file,
                    status: 'pending',
                    markdown: null
                });
                addedCount++;
                log(`[QUEUE] Added "${file.name}" to queue.`, 'info');
            } else {
                log(`[QUEUE] Ignored duplicate file: "${file.name}"`, 'warning');
            }
        });

        if (addedCount > 0) {
            updateQueueUI();
        }
    }

    // Drag & Drop Listeners
    dropzone.addEventListener('click', () => fileInput.click());
    
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            addFilesToQueue(e.target.files);
            fileInput.value = ''; // Reset file input
        }
    });

    ['dragenter', 'dragover'].forEach(eventName => {
        dropzone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropzone.classList.add('dragover');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropzone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropzone.classList.remove('dragover');
        }, false);
    });

    dropzone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files.length > 0) {
            addFilesToQueue(files);
        }
    });

    // Clear Queue Button
    clearQueueBtn.addEventListener('click', () => {
        queue = [];
        log('[QUEUE] Cleared file queue.', 'info');
        updateQueueUI();
    });

    // Clear Logs Button
    clearLogsBtn.addEventListener('click', () => {
        consoleBody.innerHTML = '';
        log('[SYSTEM] Console logs cleared.', 'system');
    });

    // Copy Content to Clipboard
    window.copyToClipboard = function(index) {
        const fileObj = convertedFiles[index];
        if (!fileObj || !fileObj.markdown) return;
        
        navigator.clipboard.writeText(fileObj.markdown)
            .then(() => {
                log(`[CLIPBOARD] Copied markdown for "${fileObj.filename}" to clipboard.`, 'success');
                // Temporary success state on the copy button
                const btn = document.getElementById(`copy-btn-${index}`);
                const origHtml = btn.innerHTML;
                btn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
                btn.classList.add('btn-success');
                setTimeout(() => {
                    btn.innerHTML = origHtml;
                    btn.classList.remove('btn-success');
                }, 2000);
            })
            .catch(err => {
                log(`[ERROR] Copy to clipboard failed: ${err}`, 'error');
            });
    };

    // Download Single File
    window.downloadMarkdown = function(index) {
        const fileObj = convertedFiles[index];
        if (!fileObj || !fileObj.markdown) return;

        const blob = new Blob([fileObj.markdown], { type: 'text/markdown;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        
        // Formulate download filename
        const baseName = fileObj.filename.substring(0, fileObj.filename.lastIndexOf('.')) || fileObj.filename;
        const downloadName = `${baseName}.md`;

        link.href = url;
        link.setAttribute('download', downloadName);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        log(`[DOWNLOAD] Downloaded "${downloadName}"`, 'success');
    };

    // Download All Files
    downloadAllBtn.addEventListener('click', () => {
        if (convertedFiles.length === 0) return;
        
        log(`[DOWNLOAD] Initiating batch download of ${convertedFiles.length} files...`, 'info');
        convertedFiles.forEach((fileObj, index) => {
            setTimeout(() => {
                window.downloadMarkdown(index);
            }, index * 250); // Small delay to prevent browser blockages
        });
    });

    // Update Results Panel
    function updateResultsUI() {
        if (convertedFiles.length === 0) {
            emptyResultsState.style.display = 'flex';
            resultsList.style.display = 'none';
            downloadAllBtn.style.display = 'none';
        } else {
            emptyResultsState.style.display = 'none';
            resultsList.style.display = 'flex';
            downloadAllBtn.style.display = 'inline-flex';
        }

        resultsList.innerHTML = '';
        convertedFiles.forEach((fileObj, index) => {
            const div = document.createElement('div');
            div.className = 'result-item';
            div.innerHTML = `
                <div class="result-header">
                    <div class="result-title">
                        <i class="fa-solid fa-file-circle-check"></i>
                        <span class="result-filename" title="${fileObj.filename}">${fileObj.filename}</span>
                    </div>
                    <div class="result-actions">
                        <button id="copy-btn-${index}" class="btn btn-secondary btn-xs" onclick="copyToClipboard(${index})">
                            <i class="fa-solid fa-copy"></i> Copy
                        </button>
                        <button class="btn btn-primary btn-xs" onclick="downloadMarkdown(${index})">
                            <i class="fa-solid fa-download"></i> Download
                        </button>
                    </div>
                </div>
            `;
            resultsList.appendChild(div);
        });
    }

    // Convert Route Handler
    async function convertFile(fileObj, queueIndex) {
        fileObj.status = 'converting';
        updateQueueUI();
        
        log(`[UPLOAD] Starting upload for "${fileObj.file.name}"...`, 'info');
        
        const formData = new FormData();
        formData.append('file', fileObj.file);

        try {
            log(`[ENGINE] Processing "${fileObj.file.name}" via Microsoft MarkItDown...`, 'info');
            
            // Dynamically determine the endpoint to support CORS/other ports (e.g. Live Server)
            const apiEndpoint = window.location.port === '5000' 
                ? '/api/convert' 
                : 'http://127.0.0.1:5000/api/convert';
            
            const response = await fetch(apiEndpoint, {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (response.ok && data.success) {
                fileObj.status = 'success';
                fileObj.markdown = data.markdown;
                
                log(`[SUCCESS] Converted "${fileObj.file.name}" to markdown successfully.`, 'success');
                
                // Add to converted files state
                convertedFiles.push({
                    filename: fileObj.file.name,
                    markdown: data.markdown
                });
                
                updateResultsUI();
            } else {
                fileObj.status = 'failed';
                const errMsg = data.error || 'Unknown server error';
                log(`[ERROR] Conversion failed for "${fileObj.file.name}": ${errMsg}`, 'error');
            }
        } catch (err) {
            fileObj.status = 'failed';
            log(`[ERROR] Network error while converting "${fileObj.file.name}": ${err.message}`, 'error');
        } finally {
            updateQueueUI();
        }
    }

    // Convert Button Action
    convertBtn.addEventListener('click', async () => {
        const filesToConvert = queue.filter(f => f.status === 'pending' || f.status === 'failed');
        if (filesToConvert.length === 0) return;

        // Set Loading State
        convertBtn.disabled = true;
        convertBtn.querySelector('.btn-text').textContent = 'Converting...';
        convertBtn.querySelector('.loader').style.display = 'inline-block';
        clearQueueBtn.disabled = true;

        log(`[BATCH] Starting batch conversion of ${filesToConvert.length} files.`, 'system');

        for (const fileObj of filesToConvert) {
            // Find current index in absolute queue list
            const idx = queue.indexOf(fileObj);
            await convertFile(fileObj, idx);
        }

        log(`[BATCH] Batch conversion complete.`, 'system');

        // Reset Button State
        convertBtn.querySelector('.btn-text').textContent = 'Convert Files';
        convertBtn.querySelector('.loader').style.display = 'none';
        clearQueueBtn.disabled = false;
        updateQueueUI();
    });
});
