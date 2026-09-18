import React,{createContext,useContext,useEffect,useState} from 'react';
import {Platform} from 'react-native';
import * as SecureStore from 'expo-secure-store';

export type AppearanceMode='light'|'dark';
type Preferences={name:string;photo:string;appearance:AppearanceMode};
const defaults:Preferences={name:'',photo:'',appearance:'light'};
const key='petsina.profile.preferences.v1';
const storage={
 read:async()=>Platform.OS==='web'?localStorage.getItem(key):SecureStore.getItemAsync(key),
 write:async(value:string)=>{if(Platform.OS==='web')localStorage.setItem(key,value);else await SecureStore.setItemAsync(key,value)},
};
const ProfilePreferencesContext=createContext({preferences:defaults,save:async(_next:Partial<Preferences>)=>{},error:''});

export function ProfilePreferencesProvider({children}:{children:React.ReactNode}){
 const [preferences,setPreferences]=useState(defaults),[error,setError]=useState('');
 useEffect(()=>{let active=true;void storage.read().then(value=>{if(!active||!value)return;const saved=JSON.parse(value) as Partial<Preferences>;setPreferences({...defaults,...saved,appearance:saved.appearance==='dark'?'dark':'light'})}).catch(()=>{});return()=>{active=false}},[]);
 async function save(next:Partial<Preferences>){const value={...preferences,...next};setPreferences(value);setError('');try{await storage.write(JSON.stringify(value))}catch{setError('Não foi possível salvar suas preferências neste dispositivo.')}}
 return <ProfilePreferencesContext.Provider value={{preferences,save,error}}>{children}</ProfilePreferencesContext.Provider>;
}
export const useProfilePreferences=()=>useContext(ProfilePreferencesContext);
