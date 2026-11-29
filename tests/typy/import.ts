// Sprawdzanie typów tak, jak zobaczy je projekt użytkownika (skipLibCheck: false):
// sam import musi przejść bez błędów — łapie niespójności w hierarchii klas (np. kolizje nazw metod).
import Plossy, { Component, type Factory } from 'plossy';
import { modal } from 'plossy/modal';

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

// @ts-expect-error — literówka w nazwie komponentu ma być błędem
Plossy.modall('#x');

export { version };
