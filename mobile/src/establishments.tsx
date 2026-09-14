import {LocalizedPressable as Pressable,LocalizedText as Text,LocalizedInput as TextInput} from './i18n';
import React,{useEffect,useState} from 'react';
import {ActivityIndicator,Linking,StyleSheet,View} from 'react-native';
import type {Establishment} from '../../shared/mobile-contract';
import {searchEstablishments} from './api';
import {colors,Icon} from './ui';

export function EstablishmentSearch({selected,onSelect}:{selected:Establishment|null;onSelect:(value:Establishment|null)=>void}){
 const [query,setQuery]=useState(''),[results,setResults]=useState<Establishment[]>([]),[loading,setLoading]=useState(false),[error,setError]=useState('');
 useEffect(()=>{let active=true;setResults([]);setError('');setLoading(false);if(query.trim().length<2)return;setLoading(true);
  const timer=setTimeout(()=>{void searchEstablishments(query.trim()).then(value=>{if(active)setResults(value.establishments)}).catch(e=>{if(active)setError(e.message)}).finally(()=>{if(active)setLoading(false)})},350);
  return()=>{active=false;clearTimeout(timer)};
 },[query]);
 return <View style={{gap:12}}>
  <Text style={d.label}>Encontre sua clínica ou pet shop</Text>
  <View style={d.search}><Icon name="search-outline" color={colors.muted} size={20}/><TextInput accessibilityLabel="Pesquisar estabelecimento" placeholder="Nome do estabelecimento" placeholderTextColor="#989aaa" value={query} maxLength={80} onChangeText={value=>{setQuery(value);onSelect(null)}} style={d.input}/>{loading&&<ActivityIndicator size="small" color={colors.primary}/>}</View>
  {error?<Text accessibilityLiveRegion="polite" style={d.hint}>{error}</Text>:!loading&&query.trim().length>=2&&!results.length?<Text style={d.hint}>Nenhum estabelecimento encontrado. Tente outro nome ou use o código da clínica.</Text>:null}
  {results.map(item=><Pressable key={item.id} accessibilityRole="button" accessibilityState={{selected:selected?.id===item.id}} onPress={()=>onSelect(item)} style={[d.card,selected?.id===item.id&&d.selected]}><View style={d.logo}><Icon name="business-outline" color={colors.primary}/></View><View style={{flex:1}}><Text verbatim style={d.name}>{item.name}</Text><Text verbatim style={d.hint}>{item.subtitle}</Text><Text style={d.hint}>{item.address||'Endereço não informado'}</Text></View><Icon name={selected?.id===item.id?'checkmark-circle':'chevron-forward'} color={colors.primary} size={20}/></Pressable>)}
  {selected&&<View style={d.linkInfo}><Text style={d.name}>Conectar com {selected.name}</Text><Text style={d.hint}>A recepção confirma seu cadastro e vincula seus pets ao sistema. Depois, você entra com o código recebido.</Text>{selected.phone.replace(/\D/g,'').length>=10&&<Pressable accessibilityRole="button" onPress={()=>void Linking.openURL('tel:'+selected.phone.replace(/\D/g,'')).catch(()=>setError('Não foi possível abrir a ligação.'))} style={d.contact}><Icon name="call-outline" color={colors.primary} size={17}/><Text style={{color:colors.primary,fontWeight:'700'}}>Solicitar acesso à recepção</Text></Pressable>}</View>}
 </View>
}
const d=StyleSheet.create({
 label:{fontSize:12,fontWeight:'700',color:'#38394b'},search:{height:54,borderRadius:18,backgroundColor:'#f0f1f7',paddingHorizontal:15,flexDirection:'row',alignItems:'center',gap:10},input:{flex:1,height:'100%',fontSize:14,color:colors.ink},hint:{fontSize:11,lineHeight:17,color:colors.muted},card:{padding:13,borderRadius:20,borderWidth:1,borderColor:'#ebebf3',backgroundColor:'#fff',flexDirection:'row',alignItems:'center',gap:12},selected:{borderColor:colors.primary,backgroundColor:'#f3f2ff'},logo:{width:44,height:44,borderRadius:15,backgroundColor:'#e9e7fd',alignItems:'center',justifyContent:'center'},name:{fontSize:13,fontWeight:'700',color:colors.ink},linkInfo:{padding:15,borderRadius:18,backgroundColor:'#f0eefc',gap:8},contact:{minHeight:44,flexDirection:'row',alignItems:'center',gap:8},
});
