import { EditorWrapper } from "../styles/editor"
import { useEffect, useState } from "react";
import { ContentBlock, ContentState, convertFromHTML, convertFromRaw, convertToRaw, EditorState } from "draft-js";
import draftToHtml from "draftjs-to-html";
import "react-draft-wysiwyg/dist/react-draft-wysiwyg.css";
import TCCReactEditor from "src/@core/components/react-draft-wysiwyg";
const TccEditor = (props: any) => {
    let state: any
    const [editorState, setEditorState] = useState(EditorState.createEmpty());
    const [errorData, setErrorData] = useState(false)

    useEffect(() => {
        props.getHtmlData(draftToHtml(convertToRaw(editorState.getCurrentContent())))
        const contentState = editorState.getCurrentContent();
        const isEmpty = !contentState.hasText();
        setErrorData(isEmpty);
    }, [editorState]);

    useEffect(() => {
        if (props.data !== <p></p> || props.data !== undefined) {
            const blocksFromHTML = convertFromHTML(props?.data?.trim() ?? '');
            const content = ContentState.createFromBlockArray(
                blocksFromHTML.contentBlocks,
                blocksFromHTML.entityMap
            );
            state = EditorState.createWithContent(content)
            setEditorState(state)
        }
    }, [props.data]);

    useEffect(() => {
        if (props.errorData) {
            props.errorData(errorData)
        }
    }, [errorData])

    useEffect(() => {
        const rawContent = convertToRaw(editorState?.getCurrentContent());
        const findTextLength = rawContent.blocks.map(block => block.text).join("\n");
        if (props && props?.validate !== undefined) {
            props?.validate(findTextLength.length)
        }
    }, [editorState])

    const imageUploadCallback = (file: any) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                resolve({ data: { link: reader.result } });
            };
            reader.onerror = (error) => reject(error);
            reader.readAsDataURL(file);
        });
    };

    return (
        <div>
            <EditorWrapper>
                <TCCReactEditor editorState={editorState} readOnly={props.readOnly ? props.readOnly : false}
                    wrapperClassName={props?.wrapperClassName}
                    onEditorStateChange={(e) => {
                        setEditorState(e)
                    }}
                    toolbar={{
                        image: {
                            uploadCallback: imageUploadCallback, // Set the image upload callback
                            previewImage: true,
                            alt: { present: true, mandatory: false },
                            inputAccept: 'image/gif,image/jpeg,image/jpg,image/png,image/svg',
                        },
                    }}
                ></TCCReactEditor>
            </EditorWrapper >
        </div >
    )
}

export default TccEditor