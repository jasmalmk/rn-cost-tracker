import * as SplashScreen from 'expo-splash-screen';

let preventPromise: Promise<void> | undefined;

const ensurePrevented = () => {
  if (!preventPromise) {
    preventPromise = SplashScreen.preventAutoHideAsync().catch((error) => {
      console.warn('SplashScreen.preventAutoHideAsync() failed', error);
    });
  }
  return preventPromise;
};

const bootPromise: Promise<void> = (async () => {
  await ensurePrevented();
  // Placeholder for any startup work such as loading fonts or data.
  await new Promise((resolve) => setTimeout(resolve, 250));
})();

export async function boot(): Promise<void> {
  await bootPromise;
}
