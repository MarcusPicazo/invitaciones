/**
 * Componentes base del Estudio. Los usan todos los pasos del panel para que se
 * vean y se comporten igual: 44 px de alto, foco visible, etiqueta y error en línea.
 */
export { Button } from './Button';
export { ConfirmDialog } from './Dialog';
export { describedBy, Field } from './Field';
export { Notice } from './Notice';
export { Section } from './Section';
export { Segmented, type SegmentedOption } from './Segmented';
export { Select, type SelectOption } from './Select';
export {
  buttonVariants,
  controlClass,
  cx,
  errorClass,
  hintClass,
  labelClass,
  type ButtonVariant,
} from './styles';
export { TextInput } from './TextInput';
export { Toggle } from './Toggle';
