import React, { useRef, useState } from "react";
import { connect } from "react-redux";
import { Button } from "@neos-project/react-ui-components";
import backend from "@neos-project/neos-ui-backend-connector";
import { selectors } from "@neos-project/neos-ui-redux-store";

// The Neos UI holds an asset property as its identifier or as {__identity}
const identifierOf = (value) => (typeof value === "string" ? value : value?.__identity || value?.__identifier || null);

// Draws the current frame of the video at its full resolution and encodes it as JPEG
const captureFrame = (video) =>
    new Promise((resolve, reject) => {
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("empty frame"))), "image/jpeg", 0.9);
    });

const FrameCapture = ({ videoIdentifier, propertyName, focusedNodePath, siteNodePath, commit, translate }) => {
    const videoRef = useRef(null);
    const [video, setVideo] = useState(null);
    const [status, setStatus] = useState("idle");
    const [error, setError] = useState(null);

    if (!videoIdentifier) {
        return null;
    }

    const open = () => {
        setError(null);
        setStatus("loading");
        backend
            .get()
            .endpoints.dataSource("codeq-videopreviewpropertyeditor-video-file", null, { video: videoIdentifier })
            .then((result) => {
                if (!result?.path) {
                    throw new Error("no video file");
                }
                setVideo(result);
                setStatus("choosing");
            })
            .catch(() => {
                setError(translate("videoLoadError"));
                setStatus("idle");
            });
    };

    const save = () => {
        setError(null);
        setStatus("saving");
        captureFrame(videoRef.current)
            .then((blob) => {
                const filename = `${video.filename.replace(/\.[^.]+$/, "")}-${translate("filenameSuffix")}.jpg`;
                const file = new File([blob], filename, { type: "image/jpeg" });
                return backend.get().endpoints.uploadAsset(file, propertyName, focusedNodePath, siteNodePath, "Image");
            })
            .then((uploadResult) => {
                commit(uploadResult.object);
                setVideo(null);
                setStatus("idle");
            })
            .catch(() => {
                setError(translate("saveError"));
                setStatus("choosing");
            });
    };

    const cancel = () => {
        setVideo(null);
        setStatus("idle");
    };

    return (
        <div style={{ marginTop: 8 }}>
            {video ? (
                <div>
                    <video
                        ref={videoRef}
                        src={video.path}
                        controls
                        muted
                        playsInline
                        preload="auto"
                        onError={() => setError(translate("videoLoadError"))}
                        style={{ display: "block", width: "100%", maxHeight: 320, background: "#000" }}
                    />
                    <p style={{ margin: "8px 0", fontSize: 12, lineHeight: 1.4 }}>{translate("chooseFrameHint")}</p>
                    <div style={{ display: "flex", gap: 8 }}>
                        <Button style="brand" isDisabled={status === "saving"} onClick={save}>
                            {translate(status === "saving" ? "saving" : "useFrame")}
                        </Button>
                        <Button style="lighter" isDisabled={status === "saving"} onClick={cancel}>
                            {translate("cancel")}
                        </Button>
                    </div>
                </div>
            ) : (
                <Button style="lighter" isDisabled={status === "loading"} onClick={open}>
                    {translate(status === "loading" ? "loadingVideo" : "takeFromVideo")}
                </Button>
            )}
            {error && <p style={{ margin: "8px 0 0", fontSize: 12, color: "#ff8700" }}>{error}</p>}
        </div>
    );
};

const ConnectedFrameCapture = connect((state) => ({
    focusedNodePath: selectors.CR.Nodes.focusedNodePathSelector(state),
    siteNodePath: state?.cr?.nodes?.siteNode,
}))(FrameCapture);

// Renders the Neos image editor unchanged and adds the frame capture below it
export default (editors, i18nRegistry) => (props) => {
    const ImageEditor = editors.get("Neos.Neos/Inspector/Editors/ImageEditor").component;
    const videoIdentifier = identifierOf(props.options?.video);
    const translate = (id) => i18nRegistry.translate(`CodeQ.VideoPreviewPropertyEditor:Main:${id}`);
    return (
        <div>
            <ImageEditor {...props} />
            <ConnectedFrameCapture
                key={videoIdentifier}
                videoIdentifier={videoIdentifier}
                propertyName={props.identifier}
                commit={props.commit}
                translate={translate}
            />
        </div>
    );
};
