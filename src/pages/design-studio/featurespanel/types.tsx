export interface DesignConfig {
    frame: { type: string; structure: string; attachment: string; construction: string };
    shape: {
      designType: string;
      roofType: string;
      orientation: string;
      reverseFall: boolean;
      dimensions: { length: number; width: number; height: number; pitchAngle: number };
      cutouts: Record<string, any>;
      gableStyles?: { left: 'Gable' | 'Hip' | 'Dutch'; right: 'Gable' | 'Hip' | 'Dutch' };
    };
    roof: {
        eaveWidth: number; type: string; pitch: number; color: string; skylight: boolean
};
    wall: { texture: string; color: string };
    floor: { texture: string; color: string };
    roofing: {
      roofsheet: string;
      roofsheetType: string;
      material: string;
      span: string;
      color: string;
      laying: string;
      overhangs: { front: number; back: number; left: number; right: number };
      skylitPanels?: Record<number, boolean>;
    };
    gutters: {
      type: string;
      color: string;
      boxGutter: { width: number; color: string };
      downpipe: { type: string; color: string; autoAdd: boolean };
      guardType?: string;
      orientation?: string;
    };
    beams: {
      posts: { type: string; color: string; alignToBeams: boolean; cornerFullHeight: boolean; intermediateFullHeight: boolean };
      fascia: { type: string; color: string };
      purlins: { color: string; extraRows: number };
      rafters: { type: string; color: string; internalCount: number; removeNoPurlin: boolean };
    };
    tools: { drawingNotes: string; slats: boolean; labels: { size: number } };
    layers: { attachment: '3d' | 'line' | false; roofSheet: '3d' | 'line' | false; beamsAndPosts: '3d' | 'line' | false; guttersAndDownpipes: '3d' | 'line' | false; footing: '3d' | 'line' | false };
    display: {
      edgeLines: boolean;
      environment: boolean;
      renderQuality: number;
      textSize: number;
      showBeamLengths: boolean;
      showPostDimensions: boolean;
      showFullLayout: boolean;
      sunPosition: { x: number; y: number };
    };
}
