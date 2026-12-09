# CodeQ.VideoPreviewPropertyEditor

> Alpha Version

A Neos inspector editor for the preview image of a video. It shows the Neos image editor and adds the button "Take preview image from video": the editor scrubs the video to a frame in the inspector, and "Use this image" uploads that frame as a JPEG to the media library and sets it as the preview image.

The texts are available in English and German.

![An editor scrubs through a video in the Neos inspector and selects a frame to use as its preview image.](docs/select-video-preview-frame.webp)

## Installation

```bash
composer require codeq/video-preview-property-editor
```

## Usage

Set the editor on the image property and pass the video property through `editorOptions.video`:

```yaml
'Vendor.Site:Mixin.Video':
  properties:
    video:
      type: Neos\Media\Domain\Model\Video
    previewImage:
      type: Neos\Media\Domain\Model\ImageInterface
      ui:
        inspector:
          editor: 'CodeQ.VideoPreviewPropertyEditor/Editor'
          editorOptions:
            video: 'ClientEval: node.properties.video'
```

All other options of the Neos image editor, such as `crop`, keep working. Without a video the button is hidden.

## How it works

The frame is taken in the editor's browser, so the server needs no ffmpeg. The data source `codeq-videopreviewpropertyeditor-video-file` gives the editor the path of the video file. The editor loads it from the host the Neos backend runs on, because a canvas can only be read for a video of the same origin. The persistent resources must therefore be reachable under `/_Resources/Persistent/` on the backend host, which is the default for local storage and for setups that proxy them.

## Development

```bash
cd Resources/Private/UserInterface
npm install
npm run build
```

The built `Resources/Public/UserInterface/Plugin.js` is committed.
