import { Runtime } from './PlatformInfo';
import { PlatformInstanceActivator } from './PlatformInstanceActivator';
import NodeWebkitAppWindow from './nw/AppWindow';
import ElectronAppWindow from './electron/AppWindow';
import { GetLocale } from '../../i18n/Localization';
import type { IObservable } from '../Observable';
import { Observable } from '../Observable';

class BrowserAppWindow implements IAppWindow {
    readonly HasControls = false;
    readonly Maximized = new Observable<boolean, IAppWindow>(false, this);

    constructor(private readonly splashURL: string) {}

    public async ShowSplash(): Promise<void> {
        document.querySelector<HTMLElement>('#app')?.classList.add('loading');
    }

    public async HideSplash(): Promise<void> {
        document.querySelector<HTMLElement>('#app')?.classList.remove('loading');
    }

    public Minimize(): void {}
    public Maximize(): void {}
    public Restore(): void {}
    public Close(): void {
        window.close();
    }
}

export interface IAppWindow {
    /**
     * Hide the application window and show the loading splash screen.
     */
    ShowSplash(): Promise<void>;
    /**
     * Show the application window and hide the loading splash screen.
     */
    HideSplash(): Promise<void>;
    readonly HasControls: boolean;
    readonly Maximized: IObservable<boolean, IAppWindow>;
    Minimize(): void;
    Maximize(): void;
    Restore(): void;
    Close(): void;
}

export function CreateAppWindow(splashURL: string): IAppWindow {
    const activator = new PlatformInstanceActivator<IAppWindow>()
        .Configure(Runtime.NodeWebkit, () => new NodeWebkitAppWindow(nw.Window.get(), splashURL))
        .Configure(Runtime.Electron, () => new ElectronAppWindow(splashURL))
        .Configure(Runtime.Chrome, () => new BrowserAppWindow(splashURL))
        .Configure(Runtime.Gecko, () => new BrowserAppWindow(splashURL))
        .Configure(Runtime.WebKit, () => new BrowserAppWindow(splashURL))
        .Configure(Runtime.Unknown, () => new BrowserAppWindow(splashURL));
    return activator.Create();
}

export function ReloadAppWindow(force = false): void {
    if(force || confirm(GetLocale().FrontendController_Reload_ConfirmNotice())) {
        window.location.reload();
    }
}