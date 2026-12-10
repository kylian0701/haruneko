import type { IObservable } from '../Observable';
import { Runtime } from './PlatformInfo';
import { PlatformInstanceActivator } from './PlatformInstanceActivator';
import NodeWebkitRemoteBrowserWindow from './nw/RemoteBrowserWindow';
import ElectronRemoteBrowserWindow from './electron/RemoteBrowserWindow';
import { Observable } from '../Observable';

class BrowserRemoteBrowserWindow implements IRemoteBrowserWindow {
    private popup: Window | null = null;
    public readonly DOMReady = new Observable<void, IRemoteBrowserWindow>(undefined, this);
    public readonly BeforeWindowNavigate = new Observable<URL, IRemoteBrowserWindow>(null, this);
    public readonly BeforeFrameNavigate = new Observable<URL, IRemoteBrowserWindow>(null, this);

    public async Open(request: Request, show: boolean, _preload: string): Promise<void> {
        this.popup = show ? window.open(request.url, '_blank') : window.open(request.url, '_blank', 'popup=no');
    }

    public async Close(): Promise<void> {
        this.popup?.close();
        this.popup = null;
    }

    public async Show(): Promise<void> {
        this.popup?.focus();
    }

    public async Hide(): Promise<void> {
        this.popup?.blur();
    }

    public async ExecuteScript<T extends void | JSONElement>(script: string): Promise<T> {
        if(!this.popup) {
            throw new Error('Remote browser window is not open');
        }
        try {
            return globalThis.eval(script) as T;
        } catch {
            return undefined as T;
        }
    }

    public async SendDebugCommand<T extends void | JSONElement>(_method: string, _parameters?: JSONObject): Promise<T> {
        return undefined as T;
    }
}

export interface IRemoteBrowserWindow {
    get DOMReady(): IObservable<void, IRemoteBrowserWindow>;
    get BeforeWindowNavigate(): IObservable<URL, IRemoteBrowserWindow>;
    get BeforeFrameNavigate(): IObservable<URL, IRemoteBrowserWindow>;
    Open(request: Request, show: boolean, preload: string): Promise<void>;
    Close(): Promise<void>;
    Show(): Promise<void>;
    Hide(): Promise<void>;
    /**
     * Evaluate the given {@link script} and return the result from the last instruction.
     */
    ExecuteScript<T extends void | JSONElement>(script: string): Promise<T>;
    /**
     * Send chrome debug protocol commands.
     * @see https://chromedevtools.github.io/devtools-protocol/1-3/
     */
    SendDebugCommand<T extends void | JSONElement>(method: string, parameters?: JSONObject): Promise<T>;
}

export function CreateRemoteBrowserWindow(): IRemoteBrowserWindow {
    return new PlatformInstanceActivator<IRemoteBrowserWindow>()
        .Configure(Runtime.NodeWebkit, () => new NodeWebkitRemoteBrowserWindow())
        .Configure(Runtime.Electron, () => new ElectronRemoteBrowserWindow())
        .Configure(Runtime.Chrome, () => new BrowserRemoteBrowserWindow())
        .Configure(Runtime.Gecko, () => new BrowserRemoteBrowserWindow())
        .Configure(Runtime.WebKit, () => new BrowserRemoteBrowserWindow())
        .Configure(Runtime.Unknown, () => new BrowserRemoteBrowserWindow())
        .Create();
}