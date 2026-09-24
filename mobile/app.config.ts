import type {ExpoConfig} from 'expo/config';
const production=process.env.EAS_BUILD_PROFILE==='production';
const api=process.env.EXPO_PUBLIC_API_URL||'';
const privacy=process.env.EXPO_PUBLIC_PRIVACY_URL||'';
const firebase=process.env.EXPO_PUBLIC_FIREBASE_ENABLED==='true';
const androidFirebase=process.env.FIREBASE_ANDROID_CONFIG;
const iosFirebase=process.env.FIREBASE_IOS_CONFIG;
if(firebase&&(!androidFirebase||!iosFirebase))throw new Error('Configure FIREBASE_ANDROID_CONFIG e FIREBASE_IOS_CONFIG antes de ativar o Firebase no app nativo. Veja FIREBASE.md.');
const https=(url:string)=>{try{const parsed=new URL(url);return parsed.protocol==='https:'&&!['localhost','127.0.0.1'].includes(parsed.hostname)&&!parsed.username&&!parsed.password}catch{return false}};
if(production&&(!https(api)||!https(privacy)||!process.env.EXPO_PUBLIC_SUPPORT_EMAIL))throw new Error('Antes de gerar a versão de loja, configure EXPO_PUBLIC_API_URL (API pública HTTPS), EXPO_PUBLIC_PRIVACY_URL e EXPO_PUBLIC_SUPPORT_EMAIL. Veja README.md.');
const config:ExpoConfig={
 name:'PetSINA',slug:'petsina',version:'1.0.0',scheme:'petsina',orientation:'portrait',userInterfaceStyle:'light',
 icon:'./assets/petsina-icon.png',
 ios:{supportsTablet:false,bundleIdentifier:'com.sina.petsina',config:{usesNonExemptEncryption:false},infoPlist:{NSAppTransportSecurity:{NSAllowsArbitraryLoads:false,NSAllowsLocalNetworking:true}}},
 android:{package:'com.sina.petsina',adaptiveIcon:{foregroundImage:'./assets/petsina-adaptive.png',backgroundColor:'#087f65'},blockedPermissions:['android.permission.RECORD_AUDIO','android.permission.READ_MEDIA_IMAGES','android.permission.READ_MEDIA_VIDEO','android.permission.READ_EXTERNAL_STORAGE','android.permission.WRITE_EXTERNAL_STORAGE']},
 web:{favicon:'./assets/petsina-icon.png',name:'PetSINA · Área do cliente',output:'single'},
 experiments:process.env.PETSINA_WEB_BASE_URL?{baseUrl:process.env.PETSINA_WEB_BASE_URL}:undefined,
 plugins:['expo-secure-store','expo-notifications','expo-sharing',['expo-location',{locationWhenInUsePermission:'O PetSINA usa sua localização enquanto você procura clínicas e pet shops próximos.'}],['expo-image-picker',{photosPermission:'O PetSINA acessa suas fotos para adicionar a imagem do seu pet.',cameraPermission:false,microphonePermission:false}],...(firebase?['@react-native-firebase/app','@react-native-firebase/auth','@react-native-firebase/messaging','@react-native-firebase/crashlytics','@react-native-google-signin/google-signin',['expo-build-properties',{ios:{useFrameworks:'dynamic'}}] as [string,Record<string,unknown>]]:[])],
 extra:{...(process.env.EAS_PROJECT_ID?{eas:{projectId:process.env.EAS_PROJECT_ID}}:{})},
};
if(firebase){config.android={...config.android,googleServicesFile:androidFirebase};config.ios={...config.ios,googleServicesFile:iosFirebase};}
export default config;
