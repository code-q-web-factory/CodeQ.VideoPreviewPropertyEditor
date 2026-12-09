import manifest from "@neos-project/neos-ui-extensibility";
import createVideoPreviewEditor from "./VideoPreviewEditor.jsx";

manifest("CodeQ.VideoPreviewPropertyEditor", {}, (globalRegistry) => {
    const editors = globalRegistry.get("inspector").get("editors");
    editors.set("CodeQ.VideoPreviewPropertyEditor/Editor", {
        component: createVideoPreviewEditor(editors, globalRegistry.get("i18n")),
    });
});
