// For Node, load app state modules but don't actually spin up the PS5 host.
// Just stub out native APIs.
// For the queue itself we'll get dependencies via createDownloadQueue.
import {dirname, resolve as resolvePath} from 'node:path';
import {existsSync} from 'node:fs';
import {fileURLToPath, pathToFileURL} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const reactPath = resolvePath(here, '../../ps5-react/node_modules/react/index.js');
// These headless queue tests do not render React. A missing optional install
// may use a test-only module which throws if a hook/render function is called.
const reactStub = 'data:text/javascript,' + encodeURIComponent(
  'const fail = () => { throw new Error("React UI invoked by a headless test"); }; export const useEffect=fail,useState=fail,useRef=fail,useContext=fail,createContext=fail,createElement=fail;'
);
const react = existsSync(reactPath) ? pathToFileURL(reactPath).href : reactStub;
const core = 'data:text/javascript,export const FileSystem = {dataDir:"/data",exists:()=>false,readFile:()=>""};export const Http = {};export const BrowserCapture = {vikingCookies:()=>[]};export const WebBrowser = {status:()=>({state:"unsupported",detail:""})};export const Platform = {OS:"desktop"};export const Image = {warm:()=>{}};export const DeviceInfo = {get:()=>({})};export const Packages = {};export const Notifications = {show(){}};export const Downloads = {setRateLimit(){}};';

export async function resolve(specifier, context, nextResolve) {
  if (specifier === '@ps5-react/core') return {url: core, shortCircuit: true};
  if (specifier === 'react') return {url: react, shortCircuit: true};
  // Static image imports normally become asset paths during the app bundle.
  // Headless catalog tests only need an opaque path, not the artwork itself.
  if (/\.(?:png|jpe?g|webp|svg|gif)$/i.test(specifier))
    return {url: 'data:text/javascript,' + encodeURIComponent('export default ' + JSON.stringify(specifier) + ';'), shortCircuit: true};
  return nextResolve(specifier, context);
}
