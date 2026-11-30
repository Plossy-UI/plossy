// Type check as a user's project sees it (skipLibCheck: false):
// the import alone must pass — catches class hierarchy inconsistencies (e.g. method name clashes).
import Plossy, { Component, Modal, type Factory } from 'plossy';
import { modal } from 'plossy/modal';
import { register, type ModalOptions } from 'plossy/core';
import * as core from 'plossy/core';

const slider = Plossy.slider('#hero');
slider?.configure({ autoplay: false }).update();
modal('#m')?.show();
const version: string = Plossy.version;

class MyWidget extends Component<{ size: number }> {}
declare module 'plossy' {
  interface PlossyCustomComponents {
    myWidget: Factory<MyWidget, { size: number }>;
  }
}
Plossy.myWidget('#w', { size: 2 })?.configure({ size: 3 });

// @ts-expect-error — a typo in a component name must be an error
Plossy.modall('#x');

// Component classes come from 'plossy' (or 'plossy/modal'); 'plossy/core' has their types only.
const isModal = (value: unknown): value is Modal => value instanceof Modal;
const options: ModalOptions = { stack: true };
register('my-widget', MyWidget);
// @ts-expect-error — plossy/core doesn't export component classes at runtime
core.Modal;

export { version, isModal, options };
