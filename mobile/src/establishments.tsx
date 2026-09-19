import {LocalizedPressable as Pressable,LocalizedText as Text,LocalizedInput as TextInput} from './i18n';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {ActivityIndicator,Animated,Linking,StyleSheet,View} from 'react-native';
import type {Establishment} from '../../shared/mobile-contract';
import {searchEstablishments} from './api';
import {Action,colors,Icon} from './ui';
import {useProfilePreferences} from './profile-preferences';

export function EstablishmentSearch({selected,onSelect,purpose='connect',currentTenantId,onBook}:{selected:Establishment|null;onSelect:(value:Establishment|null)=>void;purpose?:'connect'|'book';currentTenantId?:string;onBook?:()=>void}){
 const dark=useProfilePreferences().preferences.appearance==='dark';
 const [query,setQuery]=useState(''),[results,setResults]=useState<Establishment[]>([]),[loading,setLoading]=useState(false),[error,setError]=useState('');
 const normalized=query.trim().toLocaleLowerCase();
 const visibleResults=useMemo(()=>results.filter(item=>[item.name,item.subtitle,item.address].some(value=>value?.toLocaleLowerCase().includes(normalized))),[results,normalized]);
 useEffect(()=>{let active=true;setError('');setLoading(false);if(!query.trim()){setResults([]);return}setLoading(true);
  const timer=setTimeout(()=>{void searchEstablishments(query.trim()).then(value=>{if(active)setResults(value.establishments)}).catch(e=>{if(active)setError(e.message)}).finally(()=>{if(active)setLoading(false)})},140);
  return()=>{active=false;clearTimeout(timer)};
 },[query]);
 return <View style={{gap:12}}>
  <Text style={d.label}>{purpose==='book'?'Onde você quer cuidar?':'Encontre sua clínica ou pet shop'}</Text>
  <View style={[d.search,dark&&{backgroundColor:'#202532'}]}><Icon name="search-outline" color={colors.muted} size={20}/><TextInput accessibilityLabel="Pesquisar estabelecimento" placeholder={purpose==='book'?'Nome, bairro ou cidade':'Nome do estabelecimento'} placeholderTextColor="#989aaa" value={query} maxLength={80} onChangeText={value=>{setQuery(value);onSelect(null)}} style={d.input}/>{loading&&<ActivityIndicator size="small" color={colors.primary}/>}</View>
  {error?<Text accessibilityLiveRegion="polite" style={d.hint}>{error}</Text>:!loading&&query.trim().length>=1&&!visibleResults.length?<Text style={d.hint}>Nenhum estabelecimento encontrado. Tente outro nome ou use o código da clínica.</Text>:null}
  {visibleResults.map((item,index)=><AnimatedEstablishment key={query+'-'+item.id} item={item} index={index} query={query.trim()} dark={dark} selected={selected?.id===item.id} onPress={()=>onSelect(item)}/>)}
  {selected&&<View style={[d.linkInfo,dark&&{backgroundColor:'#252a3a'}]}><Text verbatim style={d.name}>{purpose==='book'?'Agendar em '+selected.name:'Conectar com '+selected.name}</Text><Text style={d.hint}>{purpose==='book'&&selected.id===currentTenantId?'Este estabelecimento já está conectado. Continue para escolher pet, serviço, profissional, dia e horário.':'A recepção confirma seu cadastro e vincula seus pets antes da primeira reserva pelo aplicativo.'}</Text>{purpose==='book'&&selected.id===currentTenantId&&onBook?<Action title="Ver horários disponíveis" icon="calendar-outline" onPress={onBook}/>:selected.phone.replace(/\D/g,'').length>=10&&<Pressable accessibilityRole="button" onPress={()=>void Linking.openURL('tel:'+selected.phone.replace(/\D/g,'')).catch(()=>setError('Não foi possível abrir a ligação.'))} style={d.contact}><Icon name="call-outline" color={colors.primary} size={17}/><Text style={{color:colors.primary,fontWeight:'700'}}>{purpose==='book'?'Falar com a recepção':'Solicitar acesso à recepção'}</Text></Pressable>}</View>}
 </View>
}

function AnimatedEstablishment({item,index,query,dark,selected,onPress}:{item:Establishment;index:number;query:string;dark:boolean;selected:boolean;onPress:()=>void}){
 const progress=useRef(new Animated.Value(0)).current;
 useEffect(()=>{Animated.timing(progress,{toValue:1,duration:190,delay:Math.min(index*35,140),useNativeDriver:true}).start()},[index,progress]);
 return <Animated.View style={{opacity:progress,transform:[{translateY:progress.interpolate({inputRange:[0,1],outputRange:[10,0]})}]}}><Pressable accessibilityRole="button" accessibilityState={{selected}} onPress={onPress} style={[d.card,dark&&{backgroundColor:'#202532',borderColor:'#343a49'},selected&&d.selected]}><View style={d.logo}><Icon name="business-outline" color={colors.primary}/></View><View style={{flex:1}}><HighlightedName value={item.name} query={query}/><Text verbatim style={d.hint}>{item.subtitle}</Text><Text style={d.hint}>{item.address||'Endereço não informado'}</Text></View><Icon name={selected?'checkmark-circle':'chevron-forward'} color={colors.primary} size={20}/></Pressable></Animated.View>
}

function HighlightedName({value,query}:{value:string;query:string}){const start=value.toLocaleLowerCase().indexOf(query.toLocaleLowerCase());if(start<0)return <Text verbatim style={d.name}>{value}</Text>;return <Text verbatim style={d.name}>{value.slice(0,start)}<Text verbatim style={d.match}>{value.slice(start,start+query.length)}</Text>{value.slice(start+query.length)}</Text>}

export function EstablishmentDirectory({currentTenantId,onBook}:{currentTenantId:string;onBook:()=>void}){
 const dark=useProfilePreferences().preferences.appearance==='dark';
 const [selected,setSelected]=useState<Establishment|null>(null);
 return <View style={{gap:17}}><View style={[d.hero,dark&&{backgroundColor:'#1d3439'}]}><View style={d.heroIcon}><Icon name="location-outline" color={colors.primary} size={25}/></View><Text style={d.heroTitle}>Encontre o próximo cuidado.</Text><Text style={d.heroBody}>Busque por nome, bairro ou cidade. Mostramos clínicas e pet shops que aceitam solicitações pelo PetSINA.</Text></View><EstablishmentSearch purpose="book" selected={selected} onSelect={setSelected} currentTenantId={currentTenantId} onBook={onBook}/></View>
}
const d=StyleSheet.create({
 hero:{padding:20,borderRadius:25,backgroundColor:'#e6f3f2',gap:8},heroIcon:{width:48,height:48,borderRadius:17,backgroundColor:'#ffffffaa',alignItems:'center',justifyContent:'center'},heroTitle:{fontSize:24,lineHeight:30,fontWeight:'800',color:colors.ink},heroBody:{fontSize:12,lineHeight:19,color:colors.muted},label:{fontSize:12,fontWeight:'700',color:'#38394b'},search:{height:58,borderRadius:19,backgroundColor:'#f0f1f7',paddingHorizontal:15,flexDirection:'row',alignItems:'center',gap:10},input:{flex:1,height:'100%',fontSize:14,color:colors.ink},hint:{fontSize:11,lineHeight:17,color:colors.muted},card:{padding:13,borderRadius:20,borderWidth:1,borderColor:'#ebebf3',backgroundColor:'#fff',flexDirection:'row',alignItems:'center',gap:12},selected:{borderColor:colors.primary,backgroundColor:'#f3f2ff'},logo:{width:44,height:44,borderRadius:15,backgroundColor:'#e9e7fd',alignItems:'center',justifyContent:'center'},name:{fontSize:13,fontWeight:'700',color:colors.ink},match:{color:colors.primary,textDecorationLine:'underline'},linkInfo:{padding:15,borderRadius:18,backgroundColor:'#f0eefc',gap:8},contact:{minHeight:44,flexDirection:'row',alignItems:'center',gap:8},
});
