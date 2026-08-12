import React, { useRef } from 'react';
import { Editor } from '@tinymce/tinymce-react';

declare global {
  interface Window {
    tinymce: any;
  }
}

const TinyEditor = ({ value, onChange, disabled }: any) => {
  const editorRef: any = useRef(null);

  return (
    <Editor
      apiKey="pfumb8ma1hotrpjxykppj895ig3zw0mrggd2lmn3p67gawmm"
      onInit={(_evt: any, editor: any) => (editorRef.current = editor)}
      value={value}
      disabled={disabled}
      onEditorChange={(content: any) => onChange(content)}
      init={{
        height: 400,
        menubar: false,
        plugins: [
          'autoresize',
          'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
          'anchor', 'searchreplace', 'code', 'fullscreen',
          'insertdatetime', 'media', 'table', 'help', 'toc',
          'directionality', 'codesample', 'nonbreaking', 'hr', 'textpattern'
        ],
        toolbar:
          'undo redo | blocks | ' +
          'bold italic underline forecolor backcolor | ' +
          'alignleft aligncenter alignright alignjustify | ' +
          'bullist numlist outdent indent | ' +
          'link image media codesample table charmap hr | ' +
          'removeformat | code fullscreen preview | ' +
          'ltr rtl | searchreplace | help',
        content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:14px }',
        media_live_embeds: true,
        extended_valid_elements:
          'video[autoplay|controls|src|width|height|muted|loop|playsinline]',
        setup: (editor: any) => {
          editor.on('BeforeSetContent', function (e: any) {
            if (e.content.includes('<video')) {
              e.content = e.content
                .replace('<video', '<video autoplay muted loop playsinline');
            }
          });
        },

        image_title: true,
        automatic_uploads: true,
        file_picker_types: 'image',
        file_picker_callback: function (cb: any, _value: any, meta: any) {
          if (meta.filetype === 'image') {
            const input = document.createElement('input');
            input.setAttribute('type', 'file');
            input.setAttribute('accept', 'image/*');
            input.onchange = function () {
              const file = (input.files as FileList)[0];
              const reader = new FileReader();
              reader.onload = function () {
                const id = 'blobid' + new Date().getTime();
                const blobCache = window.tinymce.activeEditor.editorUpload.blobCache;
                const base64 = (reader.result as string).split(',')[1];
                const blobInfo = blobCache.create(id, file, base64);
                blobCache.add(blobInfo);
                cb(blobInfo.blobUri(), { title: file.name });
              };
              reader.readAsDataURL(file);
            };
            input.click();
          }
        }
      }}
    />
  );
};

export default TinyEditor;
