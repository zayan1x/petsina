import React,{useState} from 'react';
import {ScrollView,View} from 'react-native';
import {LocalizedInput as TextInput,LocalizedPressable as Pressable,LocalizedText as Text} from './i18n';
import {Action,Card,Icon,colors,s} from './ui';
import {countries,countryLabel,type CountryCode} from '../../shared/regions';

export function CountryPicker({value,onChange,label='Country or region'}:{value:string;onChange:(country:CountryCode)=>void;label?:string}){
 const [open,setOpen]=useState(false),[query,setQuery]=useState('');
 const matches=countries.filter(([code,name])=>`${code} ${name}`.toLowerCase().includes(query.trim().toLowerCase()));
 return <View style={{gap:8}}><Text style={s.label}>{label}</Text><Pressable accessibilityRole="button" accessibilityLabel={label} onPress={()=>setOpen(!open)} style={[s.input,s.between]}><Text style={s.body}>{value?countryLabel(value):'Select a country'}</Text><Icon name={open?'chevron-up':'chevron-down'} size={18} color={colors.primary}/></Pressable>{open&&<Card><TextInput accessibilityLabel="Find a country" value={query} onChangeText={setQuery} placeholder="Search country" style={s.input}/><ScrollView style={{maxHeight:230}} nestedScrollEnabled keyboardShouldPersistTaps="handled">{matches.map(([code])=><Pressable key={code} accessibilityRole="button" accessibilityState={{selected:value===code}} onPress={()=>{onChange(code);setOpen(false);setQuery('')}} style={{paddingVertical:11,borderBottomWidth:1,borderBottomColor:colors.line}}><Text style={s.body}>{countryLabel(code)}</Text></Pressable>)}</ScrollView></Card>}</View>;
}

export function AccountRegion({country,area,onCountry,onArea,onSave,busy,error}:{country:string;area:string;onCountry:(value:CountryCode)=>void;onArea:(value:string)=>void;onSave:()=>void;busy:boolean;error:string}){
 return <View style={{padding:24,gap:16,flex:1,justifyContent:'center'}}><Icon name="globe-outline" size={38} color={colors.primary}/><Text style={s.title}>Where do you live?</Text><Text style={s.muted}>Choose your country so we can show clinics and pet shops in the right region. You can change this later in your profile.</Text><CountryPicker value={country} onChange={onCountry}/><Text style={s.label}>State, province or region (optional)</Text><TextInput accessibilityLabel="State, province or region" value={area} onChangeText={onArea} maxLength={80} placeholder="e.g. California, Bavaria" style={s.input}/><Action title={busy?'Saving...':'Continue'} disabled={busy||!country} onPress={onSave}/>{!!error&&<Text accessibilityRole="alert" style={s.muted}>{error}</Text>}</View>;
}
