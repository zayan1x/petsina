import {LocalizedPressable as Pressable,LocalizedText as Text} from './i18n';
import React,{useCallback,useEffect,useRef,useState} from 'react';
import {Animated,Easing,Platform,StyleSheet,View,type ImageSourcePropType} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {Icon} from './ui';

const slides:{image:ImageSourcePropType;eyebrow:string;title:string;body:string}[]=[
 {image:require('../assets/onboarding-dog-park.jpg'),eyebrow:'COMPANHIA',title:'Cada momento,\nmais perto.',body:'A rotina, os cuidados e tudo sobre o seu pet em um só lugar.'},
 {image:require('../assets/onboarding-cat-home.jpg'),eyebrow:'SAÚDE',title:'Cuidado que\nacompanha vocês.',body:'Vacinas, consultas e documentos sempre fáceis de encontrar.'},
 {image:require('../assets/onboarding-grooming.jpg'),eyebrow:'BEM-ESTAR',title:'Do carinho\nao agendamento.',body:'Marque consultas, banho e tosa com a clínica que já conhece seu pet.'},
];

export function Onboarding({onStart}:{onStart:()=>void}){
 const [index,setIndex]=useState(0),opacity=useRef(new Animated.Value(1)).current,indexRef=useRef(0),moving=useRef(false);
 const previewingIphone=Platform.OS==='web';
 const show=useCallback((next:number)=>{if(moving.current||next===indexRef.current)return;moving.current=true;const useNativeDriver=Platform.OS!=='web';Animated.timing(opacity,{toValue:0,duration:380,easing:Easing.inOut(Easing.quad),useNativeDriver}).start(()=>{indexRef.current=next;setIndex(next);Animated.timing(opacity,{toValue:1,duration:680,easing:Easing.out(Easing.cubic),useNativeDriver}).start(()=>{moving.current=false})})},[opacity]);
 useEffect(()=>{const timer=setInterval(()=>show((indexRef.current+1)%slides.length),5200);return()=>clearInterval(timer)},[show]);
 const slide=slides[index];
 return <View style={o.root}>
  <Animated.Image source={slide.image} resizeMode="cover" style={[StyleSheet.absoluteFill,{width:'100%',height:'100%',opacity}]}/>
  <LinearGradient colors={['rgba(3,15,12,.16)','rgba(3,15,12,.03)','rgba(3,15,12,.90)']} locations={[0,.42,1]} style={StyleSheet.absoluteFill}/>
  <View style={[o.brandRow,previewingIphone&&o.brandRowIphonePreview]}><View style={o.brandMark}><Icon name="paw" color="#555185" size={19}/></View>{!previewingIphone&&<><Text style={o.brand}>PetSINA</Text><Text style={o.by}>por SINA</Text></>}</View>
  <View style={[o.content,previewingIphone&&o.contentIphonePreview]}>
   <View style={o.dots}>{slides.map((_,i)=><Pressable key={i} accessibilityRole="button" accessibilityLabel={`Ver tela ${i+1}`} onPress={()=>show(i)} hitSlop={12} style={[o.dot,i===index&&o.dotActive]}/>)}</View>
   <Animated.View style={{opacity}}><Text style={o.eyebrow}>{slide.eyebrow}</Text><Text style={o.title}>{slide.title}</Text><Text style={o.body}>{slide.body}</Text></Animated.View>
   <Pressable accessibilityRole="button" onPress={onStart} style={({pressed})=>[o.button,pressed&&{opacity:.86}]}><Text style={o.buttonText}>Comece</Text><View style={o.buttonIcon}><Icon name="arrow-forward" color="#fff" size={20}/></View></Pressable>
  </View>
 </View>
}

const o=StyleSheet.create({
 root:{flex:1,backgroundColor:'#09271f',overflow:'hidden'},
 brandRow:{position:'absolute',top:22,left:24,right:24,flexDirection:'row',alignItems:'center',gap:9},
 brandRowIphonePreview:{top:72},
 brandMark:{width:36,height:36,borderRadius:18,backgroundColor:'#e5e1ff',alignItems:'center',justifyContent:'center'},
 brand:{fontSize:21,fontWeight:'800',color:'#fff',letterSpacing:-.7},by:{fontSize:10,fontWeight:'600',color:'rgba(255,255,255,.72)',marginLeft:1},
 content:{position:'absolute',left:24,right:24,bottom:28,gap:18},contentIphonePreview:{bottom:42},dots:{flexDirection:'row',gap:7,marginBottom:2},
 dot:{width:8,height:4,borderRadius:4,backgroundColor:'rgba(255,255,255,.42)'},dotActive:{width:30,backgroundColor:'#e5e1ff'},
 eyebrow:{fontSize:10,fontWeight:'800',letterSpacing:2.4,color:'#e5e1ff',marginBottom:10},
 title:{fontSize:43,lineHeight:47,fontWeight:'800',letterSpacing:-1.8,color:'#fff'},
 body:{fontSize:15,lineHeight:22,color:'rgba(255,255,255,.80)',maxWidth:330,marginTop:13},
 button:{height:60,borderRadius:30,backgroundColor:'#fff',paddingLeft:24,paddingRight:8,flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:4},
 buttonText:{fontSize:16,fontWeight:'800',color:'#102a22'},buttonIcon:{width:44,height:44,borderRadius:22,backgroundColor:'#8885ee',alignItems:'center',justifyContent:'center'},
});
