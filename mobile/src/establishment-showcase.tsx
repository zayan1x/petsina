import React,{useEffect,useState} from 'react';
import {Image,ScrollView,View,type ImageSourcePropType} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {LocalizedPressable as Pressable,LocalizedText as Text,useLanguage} from './i18n';
import {searchEstablishments} from './api';
import {useProfilePreferences} from './profile-preferences';
import {establishmentCategories,type Establishment,type EstablishmentCategory} from '../../shared/mobile-contract';
import {translate} from './translations';
import {Icon} from './ui';

const examples:{category:EstablishmentCategory;detail:string;image:ImageSourcePropType}[]=[
 {category:'Clínica veterinária',detail:'Consultas, vacinas e cuidado',image:require('../assets/showcase-vet.jpg')},
 {category:'Banho e tosa',detail:'Higiene e bem-estar',image:require('../assets/showcase-grooming.jpg')},
 {category:'Pet shop',detail:'Produtos para seu pet',image:require('../assets/showcase-shop.jpg')},
 {category:'ONG de adoção',detail:'Conheça animais para adoção',image:require('../assets/showcase-shelter.jpg')},
 {category:'Canil',detail:'Conheça o espaço e a equipe',image:require('../assets/showcase-kennel.jpg')},
];

export function EstablishmentShowcase({country,categories,onOpen,onCategory}:{country:string;categories:EstablishmentCategory[];onOpen:(item?:Establishment)=>void;onCategory:(category:EstablishmentCategory)=>void}){
 const {locale}=useLanguage(),dark=useProfilePreferences().preferences.appearance==='dark';
 const [real,setReal]=useState<Establishment[]>([]);
 useEffect(()=>{let active=true;void searchEstablishments('',country,categories.length?categories:[...establishmentCategories]).then(response=>{if(active)setReal(response.establishments)}).catch(()=>{if(active)setReal([])});return()=>{active=false}},[country,categories]);
 const matches=(category:EstablishmentCategory)=>!categories.length||categories.includes(category);
 const realCards=real.filter(item=>item.category&&establishmentCategories.some(category=>category===item.category)&&matches(item.category));
 const cards=[...realCards,...examples.filter(item=>matches(item.category)&&!realCards.some(realItem=>realItem.category===item.category))];
 return <View style={{gap:11}}>
  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10}}><Text style={{fontSize:18,fontWeight:'800',color:dark?'#f3f2fb':'#25263b'}}>Estabelecimentos para descobrir</Text><Pressable accessibilityRole="button" accessibilityLabel="Ver estabelecimentos" onPress={()=>onOpen()} style={{minHeight:38,flexDirection:'row',alignItems:'center',gap:5}}><Text style={{fontSize:11,fontWeight:'700',color:'#8d86ed'}}>Ver todos</Text><Icon name="arrow-forward" size={14} color="#8d86ed"/></Pressable></View>
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:12,paddingBottom:5}}>{cards.map((card,index)=>{
   const example='image' in card,category=card.category as EstablishmentCategory,illustration=examples.find(item=>item.category===category)?.image||examples[0].image;
   const title=example?translate(category,locale):card.name,detail=example?translate(card.detail,locale):card.address||card.subtitle;
   return <Pressable key={(example?'example-':'real-')+(example?category:card.id)} accessibilityRole="button" accessibilityLabel={(example?'Exemplo: ':'')+title} onPress={()=>{if(example){onCategory(category);onOpen()}else onOpen(card)}} style={({pressed})=>({width:index===0?207:182,height:218,borderRadius:21,overflow:'hidden',backgroundColor:dark?'#27353a':'#d5e6e3',opacity:pressed?.82:1})}>
    <Image source={illustration} resizeMode="cover" style={{width:'100%',height:'100%',position:'absolute'}}/>
    <LinearGradient colors={['#0c1c2300','#091c2480','#08191de8']} locations={[0,.52,1]} style={{position:'absolute',left:0,right:0,top:0,bottom:0}}/>
    <View style={{flex:1,padding:13,justifyContent:'space-between'}}><View style={{alignSelf:'flex-start',backgroundColor:'#071b21aa',borderRadius:10,paddingHorizontal:8,paddingVertical:5}}><Text verbatim style={{fontSize:9,fontWeight:'800',color:'#e1fffa',letterSpacing:.5}}>{example?'EXEMPLO':'FOTO ILUSTRATIVA'}</Text></View><View style={{gap:4}}><Text verbatim numberOfLines={2} style={{fontSize:17,fontWeight:'800',color:'#fff'}}>{title}</Text><Text verbatim numberOfLines={2} style={{fontSize:10,lineHeight:14,color:'#e0ebea'}}>{detail}</Text><Text verbatim style={{fontSize:9,fontWeight:'700',color:'#8ce2d4'}}>{translate(category,locale)}</Text></View></View>
   </Pressable>;
  })}</ScrollView>
  <Text style={{fontSize:10,color:dark?'#9ca8b2':'#727b82'}}>Fotos ilustrativas. Cards marcados como exemplo não representam estabelecimentos cadastrados.</Text>
 </View>;
}
