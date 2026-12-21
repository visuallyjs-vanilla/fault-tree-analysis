import {FTA_SHAPES} from "./ftaShapes";
import {CONNECTOR_TYPE_ORTHOGONAL, Vertex} from "@visuallyjs/browser-ui";

const diagramOptions = {
    grid: {
        size: { width: 20, height: 20 }
    },
    zoomToFit:true,

    edges: {
        allowUnattached:false,
        connector: {
            // use an orthogonal connector with a corner radius of 5px
            type: CONNECTOR_TYPE_ORTHOGONAL,
            options: { cornerRadius: 5 }
        },
        targetMarker:{
            // marker to show on all edges
            type:"Arrow",
            options:{
                width:12,
                length:10,
                foldback:0.76
            }
        }
    },
    profile: {
        type: "diagram",
        lineCrossings:true,
        lasso:{
            autoArm:true
        },
        mediator:{
            canLink:(v:Vertex) => v.type !== "top-event"
        },
        cells: {
            rotatable:false,
            resizable:false
        }
    }
, vertices: { shapes: {
        sets: [FTA_SHAPES]
    } }}

export default diagramOptions
