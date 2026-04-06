import SplashScreen from "../components/SplashScreen";

export default function Index() {
  return <SplashScreen nextRoute="/(auth)/signin" duration={2500} />;
}