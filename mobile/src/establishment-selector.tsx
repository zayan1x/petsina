import React,{useEffect,useRef} from 'react';
import {Animated,ScrollView} from 'react-native';
import {LocalizedPressable as Pressable,LocalizedText as Text,useLanguage} from './i18n';
import {translate} from './translations';
import {useProfilePreferences} from './profile-preferences';
import {establishmentCategories,type EstablishmentCategory} from '../../shared/mobile-contract';

function SelectorChip({category,selected,onPress,dark}:{category:EstablishmentCategory;selected:boolean;onPress:()=>void;dark:boolean}){
 const {locale}=useLanguage(),label=translate(category,locale),progress=useRef(new Animated.Value(selected?1:0)).current;
 useEffect(()=>{const animation=Animated.spring(progress,{toValue:selected?1:0,stiffness:400,damping:22,mass:1,useNativeDriver:false});animation.start();return()=>animation.stop()},[progress,selected]);
 const base=Math.max(85,Math.min(175,label.length*6.5+30));
 return <Animated.View style={{width:progress.interpolate({inputRange:[0,1],outputRange:[base,base+10]}),height:39,borderRadius:22,backgroundColor:progress.interpolate({inputRange:[0,1],outputRange:[dark?'#252b38':'#fff','#0aa997']}),borderWidth:1,borderColor:progress.interpolate({inputRange:[0,1],outputRange:[dark?'#454c5e':'#d1d5db','#0aa997']})}}>
  <Pressable accessibilityRole="checkbox" accessibilityState={{checked:selected}} accessibilityLabel={label} onPress={onPress} style={{flex:1,flexDirection:'row',alignItems:'center',justifyContent:'center',paddingHorizontal:10,overflow:'hidden',borderRadius:22}}>
   <Text verbatim numberOfLines={1} style={{fontSize:11,fontWeight:'600',color:selected?'#fff':dark?'#ececf5':'#263044'}}>{label}</Text>
  </Pressable>
 </Animated.View>;
}

export function EstablishmentSelector({selected,onChange}:{selected:EstablishmentCategory[];onChange:(value:EstablishmentCategory[])=>void}){
 const dark=useProfilePreferences().preferences.appearance==='dark';
 return <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel="Tipos de estabelecimento" contentContainerStyle={{alignItems:'center',gap:8,paddingVertical:3,paddingHorizontal:2}}>{establishmentCategories.map(category=><SelectorChip key={category} category={category} selected={selected.includes(category)} dark={dark} onPress={()=>onChange(selected.includes(category)?selected.filter(value=>value!==category):[...selected,category])}/>)}</ScrollView>;
}
