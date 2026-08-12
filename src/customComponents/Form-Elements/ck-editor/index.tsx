import React, { useRef, useEffect, useState } from 'react';
import { CKEditor } from 'ckeditor4-react';

const CKEditorComponent = ({ value, onChange, disabled }: any) => {
  const editorInstanceRef = useRef<any>(null);
  const [previewContent, setPreviewContent] = useState('');
  const [isEditorReady, setIsEditorReady] = useState(false);

  const handleEditorReady = (event: any) => {
    const editor = event.editor;
    editorInstanceRef.current = editor;
    setIsEditorReady(true);

    if (value) {
      editor.setData(value);
    }

    editor.on('change', () => {
      setPreviewContent(editor.getData());
    });

    editor.commands.image.exec = () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (e: any) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event: any) => {
          const base64 = event.target.result;
          const imgTag = `<img src="${base64}" alt="${file.name}" style="max-width:100%; height:auto; display:block; margin-right: 25px;" />`;
          editor.insertHtml(imgTag);
        };
        reader.readAsDataURL(file);
      };
      input.click();
    };

    editor.addCommand('insertVideoURL', {
      exec: function (editor: any) {
        const videoUrl = prompt('Enter video URL or iframe code (YouTube, Vimeo, or any iframe):');
        if (!videoUrl) return;

        let videoHtml = '';

        if (videoUrl.trim().startsWith('<iframe')) {
          videoHtml = videoUrl;
        }
        else if (videoUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)) {
          const youtubeMatch: any = videoUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
          const videoId = youtubeMatch[1];
          videoHtml = `<iframe width="560" height="315" src="https://www.youtube.com/embed/${videoId}" 
            frameborder="0" allowfullscreen style="max-width:100%; display:block; margin:10px auto;"></iframe>`;
        }
        else if (videoUrl.includes('vimeo.com')) {
          const vimeoMatch = videoUrl.match(/vimeo\.com\/(\d+)/);
          if (vimeoMatch) {
            const videoId = vimeoMatch[1];
            videoHtml = `<iframe src="https://player.vimeo.com/video/${videoId}" width="560" height="315" 
              frameborder="0" allowfullscreen style="max-width:100%; display:block; margin:10px auto;"></iframe>`;
          }
        }
        else if (videoUrl.includes('facebook.com')) {
          videoHtml = `<iframe src="https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(videoUrl)}" 
            width="560" height="315" style="max-width:100%; display:block; margin:10px auto;" 
            frameborder="0" allowfullscreen></iframe>`;
        }
        else {
          videoHtml = `<iframe src="${videoUrl}" width="560" height="315" 
            frameborder="0" allowfullscreen style="max-width:100%; display:block; margin:10px auto;"></iframe>`;
        }

        if (videoHtml) {
          editor.insertHtml(videoHtml);
        } else {
          alert('Invalid video URL. Please check the URL and try again.');
        }
      }
    });


    editor.addCommand('iframe', {
      exec: function (editor: any) {
        const iframeUrl = prompt('Enter video URL (YouTube, Vimeo, etc.) or iframe src:');
        if (!iframeUrl) return;

        let finalUrl = iframeUrl;
        let videoType = '';

        if (iframeUrl.includes('youtube.com/watch?v=')) {
          const videoId = iframeUrl.split('v=')[1].split('&')[0];
          finalUrl = `https://www.youtube.com/embed/${videoId}`;
          videoType = 'YouTube';
        }
        else if (iframeUrl.includes('youtu.be/')) {
          const videoId = iframeUrl.split('youtu.be/')[1].split('?')[0];
          finalUrl = `https://www.youtube.com/embed/${videoId}`;
          videoType = 'YouTube';
        }
        else if (iframeUrl.includes('vimeo.com/') && !iframeUrl.includes('player.vimeo.com')) {
          const videoId = iframeUrl.split('vimeo.com/')[1].split('?')[0];
          finalUrl = `https://player.vimeo.com/video/${videoId}`;
          videoType = 'Vimeo';
        }

        const iframeHtml = `<iframe src="${finalUrl}" width="560" height="315" frameborder="0" allowfullscreen style="max-width:100%; display:block; margin:10px auto;" title="${videoType} Video"></iframe>`;
        editor.insertHtml(iframeHtml);

      }
    });
  };

  const addVideoURL = () => {
    if (editorInstanceRef.current) {
      editorInstanceRef.current.execCommand('insertVideoURL');
    }
  };

  useEffect(() => {
    if (isEditorReady && editorInstanceRef.current && value !== undefined) {
      const currentData = editorInstanceRef.current.getData();
      if (currentData !== value) {
        editorInstanceRef.current.setData(value || '');
      }
    }
  }, [value, isEditorReady]);

  return (
    <div className="my-editor-wrapper">
      <style>
        {`
          .preview-content p {
            font-size: 13px !important;
            margin: 0 0 1em 0;
            line-height: 1.6;
          }
          .preview-content h1 { font-size: 2em !important; margin: 0.67em 0; }
          .preview-content h2 { font-size: 1.5em !important; margin: 0.75em 0; }
          .preview-content h3 { font-size: 1.17em !important; margin: 0.83em 0; }
          .preview-content h4 { font-size: 1em !important; margin: 1.12em 0; }
          .preview-content h5 { font-size: 0.83em !important; margin: 1.5em 0; }
          .preview-content h6 { font-size: 0.75em !important; margin: 1.67em 0; }
          .preview-content strong, .preview-content b { font-weight: bold; }
          .preview-content em, .preview-content i { font-style: italic; }
          .preview-content ul, .preview-content ol { margin: 1em 0; padding-left: 40px; }
          .preview-content li { margin: 0.5em 0; }
          .preview-content img { 
            max-width: 100%; 
            height: auto; 
          }
          .preview-content iframe { 
            max-width: 100%; 
            height: auto; 
            display: block; 
            margin: 10px auto;
            min-height: 315px;
          }
       
        `}
      </style>

      <div>
        <div style={{ flex: '1', minWidth: '100%' }}>
          <CKEditor
            initData={value || ''}
            onInstanceReady={handleEditorReady}
            config={{
              allowedContent: true,
              disallowedContent: 'script; *[on*]; style{*}',
              forceSimpleAmpersand: false,
              processHtmlEntities: true,
              extraPlugins: 'font,colorbutton,justify,print,table,autogrow,div,find,forms,iframe,preview,selectall,showblocks,smiley,templates,indent,indentlist,indentblock',
              removePlugins: 'resize,flash,scayt,emoji,pagebreak',
              autoGrow_minHeight: 300,
              autoGrow_maxHeight: 800,
              contentsCss: [
                'body { font-family: Arial, sans-serif; font-size: 13px; line-height: 1.6; color: #333; }',
                'p { font-size: 13px !important; margin: 0 0 1em 0; line-height: 1.6; }',
                'h1 { font-size: 2em !important; margin: 0.67em 0; }',
                'h2 { font-size: 1.5em !important; margin: 0.75em 0; }',
                'h3 { font-size: 1.17em !important; margin: 0.83em 0; }',
                'h4 { font-size: 1em !important; margin: 1.12em 0; }',
                'h5 { font-size: 0.83em !important; margin: 1.5em 0; }',
                'h6 { font-size: 0.75em !important; margin: 1.67em 0; }',
                'strong, b { font-weight: bold; }',
                'em, i { font-style: italic; }',
                'ul, ol { margin: 1em 0; padding-left: 40px; }',
                'li { margin: 0.5em 0; }',
                'img { max-width: 100%; height: auto;}',
                'iframe { max-width: 100%; height: auto; display: block; margin: 10px auto; min-height: 315px; background: #f0f0f0; border: 2px dashed #999; position: relative; }',
                'iframe::before { content: "🎥 Video Preview - Click Preview panel to see actual video"; display: block; text-align: center; padding: 40px 20px; font-size: 14px; color: #666; font-weight: bold; }'
              ],
              bodyClass: 'editor-content',
              fontSize_defaultLabel: '13px',
              font_defaultLabel: 'Arial',
              startupFocus: false,
              toolbar: [
                { name: 'document', items: ['Source', '-', 'Preview', 'Print', '-', 'Templates'] },
                { name: 'clipboard', items: ['Cut', 'Copy', 'Paste', 'PasteText', 'PasteFromWord', '-', 'Undo', 'Redo'] },
                { name: 'editing', items: ['Find', 'Replace', '-', 'SelectAll'] },
                { name: 'forms', items: ['Checkbox', 'Radio', 'TextField', 'Textarea', 'Select', 'Button', 'HiddenField'] },
                { name: 'basicstyles', items: ['Bold', 'Italic', 'Underline', 'Strike', 'Subscript', 'Superscript', '-', 'RemoveFormat'] },
                { name: 'paragraph', items: ['NumberedList', 'BulletedList', '-', 'Outdent', 'Indent', '-', 'Blockquote', 'CreateDiv', '-', 'JustifyLeft', 'JustifyCenter', 'JustifyRight', 'JustifyBlock'] },
                { name: 'links', items: ['Link', 'Unlink', 'Anchor'] },
                '/',
                { name: 'insert', items: ['Image', 'Table', 'HorizontalRule', 'Smiley', 'SpecialChar', 'Iframe'] },
                { name: 'styles', items: ['Styles', 'Format', 'Font', 'FontSize'] },
                { name: 'colors', items: ['TextColor', 'BGColor'] },
                { name: 'tools', items: ['Maximize', 'ShowBlocks'] }
              ]
            }}
            readOnly={disabled}
            onChange={(event: any) => {
              const data = event.editor.getData();
              onChange(data);
            }}
          />
        </div>


      </div>
    </div>
  );
};

export default CKEditorComponent;