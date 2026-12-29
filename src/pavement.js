import {textures} from './surfaces.js'
const maps=['bitumenN','bitumenARM','castN','castARM','paversN']
export function streetRelief(s){
 for(let key of maps)s.uniforms[key]={value:textures[key]}
 s.fragmentShader='uniform sampler2D '+maps.join(',')+';\n'+s.fragmentShader
 s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {
     float reach=1.-smoothstep(23.,108.,length(vViewPosition));
     vec3 rel=vec3(0.,0.,1.);
     float gloss=.865;
     float damp=0.;
     if(reach>.001){
        vec2 uv=P/2.627;
        vec3 chips=texture2D(bitumenN,uv).xyz*2.-1.;
        vec2 stoneUV=P/2.85;
        vec3 pit=texture2D(castN,stoneUV).xyz*2.-1.;
        if(id<.5){
          vec3 rg=texture2D(bitumenARM,uv).rgb;
          vec3 mixN=texture2D(bitumenN,P.yx/6.4).yxz*2.-1.;
          vec2 rockN=chips.xy*.96+mixN.xy*.67;
          rel.xy=mix(rockN,pit.xy*.9,field.r);
          // Dust trapped in the verge, tar pores, worn tracks and exposed aggregate.
          float polish=smoothstep(.124,.74,field.g)*(.7+.51*macro);
          float small=1.-smoothstep(6.,42.,length(vViewPosition));
          float blacks=texture2D(roadTex,uv).r;
          float embedded=clamp((blacks-.238)*1.68,-.28,.419);
          float shade=clamp((rg.r-.928)*1.819,-.315,.112);
          float aged=texture2D(crackTex,P*vec2(.022,.061)).r;
          float sandy=smoothstep(.39,.82,field.b*1.03+aged-.17)*(.49+grit*1.68);
          vec3 tint=mix(vec3(1.05,1.035,.986),vec3(.72,.795,.89),polish*.64);
          float scales=1.+(embedded+shade)*small+(aged-.254)*.72;
          diffuseColor.rgb*=mix(vec3(1.),scales*tint,reach*(1.-field.r));
          diffuseColor.rgb+=vec3(.071,.05,.027)*sandy*reach;
          damp=field.b*smoothstep(.187,.429,wear)*(.46+.93*sand);
          gloss=clamp(rg.g*.94-.208*polish-.312*damp,.34,.99);
          diffuseColor.rgb*=1.-.265*damp*reach;
          // Shallow incisions and sealant have opposed sloping sides.
          vec2 slab=abs(fract(P/6.75+.5)-.5)*6.75;
          rel.xy-=sign(fract(P/6.75+.5)-.5)*(1.-smoothstep(.014,.051,slab))*.68*field.r;
        }else if(id<1.5){
          vec2 slab=P/vec2(1.15,.574);
          slab.x+=.5*mod(floor(slab.y),2.);
          vec2 side=fract(slab)-.5;
          vec2 edge=(.5-abs(side))*vec2(1.15,.574);
          float a=min(edge.x,edge.y);
          vec2 shift=vec2(rHash(floor(slab)),rHash(floor(slab)+.35));
          float soot=texture2D(crackTex,stoneUV*1.76+shift*.041).g;
          float oxide=texture2D(castARM,stoneUV+shift*.2).r;
          vec3 agg=texture2D(paversN,vec2(P.x/(3.*1.15),P.y/(6.*.574))).xyz*2.-1.;
          vec2 bevel=sign(side)*(1.-smoothstep(.009,.03,edge))*.52;
          rel.xy=bevel+pit.xy*.615+agg.xy*.21+chips.xy*.28;
          gloss=.684+shift.x*.116;
          float corner=1.-smoothstep(.0,.073,a+.04*(soot-.228));
          diffuseColor.rgb*=mix(vec3(1.),(.916+.4*soot)*(.44+.59*oxide)*vec3(.948+.129*shift.x,.97+.063*shift.x,1.)*(1.-.255*corner),reach);
        }else if(id<2.5){
          rel.xy=pit.xy*.91+chips.xy*.69;
          float grout=fract(L.x/1.28);
          rel.x+=.39*sign(grout-.5)*(1.-smoothstep(.009,.022,.5-abs(grout-.5)));
          diffuseColor.rgb*=1.-reach*(.541-sand)*.88;
          gloss=.686;
        }else if(id<3.5){
          float along=L.y>.5?P.x:P.y;
          float rib=fract(along*8.+.5)-.5;
          float g=sign(rib)*(1.-smoothstep(.11,.18,abs(rib)))*smoothstep(.077,.11,abs(rib));
          rel.xy=pit.xy*.426+(L.y>.5?vec2(g,0.):vec2(0.,g))*.874;
          if(L.y>.02&&L.y<.98){
            vec2 cone=fract(P*8.)-.5;
            rel.xy=cone*3.3*(1.-smoothstep(.235,.302,length(cone)));
          }
          gloss=.57;
        }else if(id<4.5){
          rel.xy=chips.xy*.64+pit.xy*.342;
          gloss=clamp(.495+.52*dirt-.093*field.g,.346,.719);
          diffuseColor.rgb*=1.-field.g*.22*reach;
        }else if(id<6.5){
          rel.xy=pit.xy*.51;metalnessFactor=.41;gloss=.524;
        }else if(id>7.5){
          rel.xy=pit.xy*.725;gloss=.568;
          diffuseColor.rgb*=1.+reach*(dirt-.25)*.774;
        }
        vec3 upN=inverseTransformDirection(normal,viewMatrix);
        vec3 off=vec3(rel.x,0.,rel.y);
        off-=dot(off,upN)*upN;
        normal=normalize(mat3(viewMatrix)*(upN+off*reach));
     }
     roughnessFactor=mix(.871,gloss,reach);
   }
 `)
}

