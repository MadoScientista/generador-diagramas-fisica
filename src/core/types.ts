export type AxisType = 'x' | 'y';
export type CharacterType =
  | 'square'
  | 'caminando-1'
  | 'caminando-2'
  | 'automovil-1'
  | 'bicicleta-1'
  | 'bicicleta-2'
  | 'paseando-perro-1'
  | 'trotando-1'
  | 'viendo-mapa-1'
  | 'caja-rectangular'
  | 'refrigerador'
  | 'mueble-1'
  | 'cama-1'
  | 'automovil-frontal-1'
  | 'camion-lateral-1'
  | 'empujando-1'
  | 'empujando-2'
  | 'empujando-3'
  | 'empujando-4'
  | 'empujando-5'
  | 'tirando-1'
  | 'tirando-2'
  | 'tirando-3'
  | 'tirando-4';
export type GroundType = 'line' | 'grass' | 'street' | 'beach';
export type Orientation = 'left' | 'right' | 'none' | 'up' | 'down';
export type SemanticRole =
  | 'initial'
  | 'final'
  | 'origin'
  | 'velocity'
  | 'acceleration'
  | 'force'
  | 'electric-field'
  | 'label-xi'
  | 'label-xf'
  | 'label-v'
  | 'label-vi'
  | 'label-vf'
  | 'label-a'
  | 'label-dx'
  | 'label-t'
  | 'label-P'
  | 'label-N'
  | 'label-F'
  | 'label-F1'
  | 'label-F2'
  | 'label-fr'
  | 'label-T'
  | 'label-sumF'
  | 'label-Px'
  | 'label-Py'
  | 'label-muK'
  | 'label-muS'
  | `label-P${number}`
  | `label-T${number}`
  | `label-m${number}`
  | 'label-g'
  | 'custom';
export type VectorType = 'velocity' | 'acceleration' | 'force' | 'electric-field';
export type Layer = 'ground' | 'background' | 'axis' | 'positions' | 'character' | 'vectors' | 'displacement' | 'labels';

export interface NodeBase {
  id: string;
  visible: boolean;
}

export interface SceneNode extends NodeBase {
  type: 'scene';
  children: SceneGraphNode[];
}

export interface AxisNode extends NodeBase {
  type: 'axis';
  axisType: AxisType;
  orientation: Orientation;
  showTicks: boolean;
  showArrow: boolean;
}

export interface OriginNode extends NodeBase {
  type: 'origin';
  label: string;
}

export interface PositionNode extends NodeBase {
  type: 'position';
  semanticRole: SemanticRole;
  physicalValue: number;
  showMarker: boolean;
  showLabel: boolean;
}

export interface CharacterNode extends NodeBase {
  type: 'character';
  orientation: Orientation;
  characterType?: CharacterType;
  position?: 'initial' | 'final';
  actorSide?: 'left' | 'right';
}

export interface VectorNode extends NodeBase {
  type: 'vector';
  vectorType: VectorType;
  orientation: Orientation;
  magnitude: number;
  position?: 'initial' | 'final' | 'center';
  angle?: number;
  anchor?: 'top' | 'bottom' | 'left' | 'right' | 'center' | 'below-surface' | 'above-mass';
  free?: boolean;
  resultant?: boolean;
  actorId?: string;
}

export interface TextSegment {
  text: string;
  dy: number;
  fontSize: number;
}

export interface LabelNode extends NodeBase {
  type: 'label';
  text: string;
  segments: TextSegment[];
  semanticRole: SemanticRole;
  textAnchor?: 'start' | 'middle' | 'end';
}

export interface DisplacementArrowNode extends NodeBase {
  type: 'displacement-arrow';
  orientation: Orientation;
  physicalXi: number;
  physicalXf: number;
}

export interface GroundNode extends NodeBase {
  type: 'ground';
  groundType: GroundType;
}

export interface SurfaceNode extends NodeBase {
  type: 'surface';
  angle: number;
}

export interface CeilingNode extends NodeBase {
  type: 'ceiling';
}

export interface CableNode extends NodeBase {
  type: 'cable';
  index: number;
  count: number;
}

export interface BaseNode extends NodeBase {
  type: 'base';
}

export interface GroupNode extends NodeBase {
  type: 'group';
  children: SceneGraphNode[];
}

export type SceneGraphNode =
  | SceneNode
  | AxisNode
  | OriginNode
  | PositionNode
  | CharacterNode
  | VectorNode
  | LabelNode
  | DisplacementArrowNode
  | GroundNode
  | SurfaceNode
  | CeilingNode
  | CableNode
  | BaseNode
  | GroupNode;

export interface Point {
  x: number;
  y: number;
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PositionedNode {
  id: string;
  node: SceneGraphNode;
  position: Point;
  boundingBox: BoundingBox;
  layer: Layer;
  rotation: number;
  visible: boolean;
}

export interface LayoutScene {
  nodes: PositionedNode[];
  viewportWidth: number;
  viewportHeight: number;
}

export type SceneGraph = SceneNode;

export interface ValidationError {
  field: string;
  message: string;
}

export type ValidationResult =
  | { valid: true }
  | { valid: false; errors: ValidationError[] };

export interface PhysicsInput {
  moduleId: string;
  [key: string]: unknown;
}

export interface PhysicsResult {
  [key: string]: unknown;
}

export interface DiagramModel {
  moduleId: string;
  [key: string]: unknown;
}

export interface ModuleInfo {
  id: string;
  name: string;
  description: string;
}

export interface PhysicsModule {
  info: ModuleInfo;
  validate(input: Record<string, string>): ValidationResult;
  solve(input: Record<string, number>): PhysicsResult;
  infer(result: PhysicsResult): DiagramModel;
  buildScene(model: DiagramModel): SceneGraph;
}

export interface RendererError {
  type: 'renderer';
  message: string;
}

export interface LayoutError {
  type: 'layout';
  message: string;
}

export interface PipelineError {
  type: 'validation' | 'physics' | 'inference' | 'scene' | 'layout' | 'render';
  message: string;
  detail?: string;
}

export interface PipelineSuccess {
  type: 'success';
  svg: string;
  layoutScene: LayoutScene;
}

export type PipelineResult = PipelineSuccess | PipelineError;
