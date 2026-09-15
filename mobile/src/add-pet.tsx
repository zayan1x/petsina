import React,{useState} from 'react';
import {Image,StyleSheet,View} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {LocalizedInput as TextInput,LocalizedPressable as Pressable,LocalizedText as Text} from './i18n';
import {Action,Chip,Icon,colors,s} from './ui';
import {savePersonalPet,uploadPetPhoto} from './api';
import type {MobileSnapshot} from '../../shared/mobile-contract';

export function AddPet({token,onDone}:{token:string;onDone:(data:MobileSnapshot)=>void}){
 const [name,setName]=useState(''),[species,setSpecies]=useState(''),[breed,setBreed]=useState(''),[sex,setSex]=useState(''),[asset,setAsset]=useState<ImagePicker.ImagePickerAsset|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const valid=!!name.trim()&&!!species&&!!breed.trim()&&!!sex&&!!asset&&!busy;
 async function pick(){setError('');const result=await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],allowsEditing:true,aspect:[1,1],quality:.55});if(!result.canceled)setAsset(result.assets[0])}
 async function save(){if(!valid||!asset)return;setBusy(true);setError('');try{const photo=await uploadPetPhoto(token,asset);onDone(await savePersonalPet(token,{name,species,breed,sex,photo}))}catch(e){setError(e instanceof Error?e.message:'Não foi possível adicionar seu pet.')}finally{setBusy(false)}}
 return <View style={x.root}>
  <View style={x.hero}><Pressable accessibilityRole="button" accessibilityLabel="Escolher foto do pet" onPress={()=>void pick()} style={x.photo}>{asset?<Image source={{uri:asset.uri}} style={x.image}/>:<><Icon name="camera-outline" size={34} color={colors.primary}/><Text style={x.photoText}>Adicionar foto</Text></>}</Pressable><View style={s.grow}><Text style={s.title}>Novo companheiro</Text><Text style={s.muted}>Comece com o essencial. A clínica completa os dados de saúde durante os atendimentos.</Text></View></View>
  <View style={x.field}><Text style={s.label}>Nome do pet</Text><TextInput accessibilityLabel="Nome do pet" value={name} onChangeText={setName} placeholder="Como ele se chama?" autoCapitalize="words" maxLength={80} style={s.input}/></View>
  <View style={x.field}><Text style={s.label}>Espécie</Text><View style={s.wrap}>{['Canina','Felina','Outra'].map(value=><Chip key={value} label={value} selected={species===value} onPress={()=>setSpecies(value)}/>)}</View></View>
  <View style={x.field}><Text style={s.label}>Raça</Text><TextInput accessibilityLabel="Raça do pet" value={breed} onChangeText={setBreed} placeholder="Ex.: SRD, Shih-tzu, Siamês" autoCapitalize="words" maxLength={80} style={s.input}/></View>
  <View style={x.field}><Text style={s.label}>Sexo</Text><View style={s.wrap}>{['Macho','Fêmea'].map(value=><Chip key={value} label={value} selected={sex===value} onPress={()=>setSex(value)}/>)}</View></View>
  {!!error&&<View style={x.error}><Icon name="information-circle-outline" color="#a64b5a"/><Text accessibilityRole="alert" style={x.errorText}>{error}</Text></View>}
  <Action title={busy?'Salvando...':'Adicionar à minha família'} disabled={!valid} onPress={()=>void save()}/>
 </View>
}
const x=StyleSheet.create({root:{gap:20},hero:{flexDirection:'row',alignItems:'center',gap:16},photo:{width:112,height:112,borderRadius:34,backgroundColor:'#efedff',borderWidth:2,borderStyle:'dashed',borderColor:'#b9b4f4',alignItems:'center',justifyContent:'center',overflow:'hidden',gap:6},image:{width:'100%',height:'100%'},photoText:{fontSize:11,fontWeight:'700',color:colors.primary},field:{gap:8},error:{padding:13,borderRadius:14,backgroundColor:'#fff0f2',flexDirection:'row',gap:8},errorText:{flex:1,fontSize:12,lineHeight:18,color:'#7b3541'}});
