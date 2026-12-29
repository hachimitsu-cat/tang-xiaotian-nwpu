shader_type spatial;
render_mode specular_disabled;

// Cycle and stride are independent per actor. UV.x marks the joint to which
// each rigid part belongs. The knee and foot inherit the parent's rotation.
uniform float seconds;
varying vec3 pigment;
vec2 swing(vec2 v, float a) {
	float c = cos(a), s = sin(a);
	return vec2(c*v.x-s*v.y, s*v.x+c*v.y);
}
void vertex() {
	// GLES can multiply vertex COLOR by an uninitialised instance tint
	// on a custom-data-only batch. Keep clothing and skin hues independent.
	pigment = vec3(UV.y,UV2.xy);
	if(!OUTPUT_IS_SRGB) pigment = pow(pigment,vec3(2.2));
	float t = seconds*INSTANCE_CUSTOM.x*3.0*2.47 + INSTANCE_CUSTOM.y*6.2831853;
	float stride = sin(t);
	float part = floor(UV.x+0.5);
	float side = mod(part,2.0)>0.5 ? -1.0 : 1.0;
	float bend = max(0.0,side*cos(t));
	float hip = side*stride*0.393-0.158*bend;
	float knee = 0.085+0.501*bend;
	float angle = 0.0;
	vec3 v = VERTEX;
	if (part>8.5) {
		float head = 0.164*sin(0.83*seconds+INSTANCE_CUSTOM.y*6.2831853)-0.072*stride;
		v.xz = swing(v.xz-vec2(0.0,0.025),head)+vec2(0.0,0.025);
		NORMAL.xz = swing(NORMAL.xz,head);
	} else if (part>2.5) {
		if(part>6.5) {
			float foot = -0.053-hip-knee+0.429*bend;
			v.yz = swing(v.yz-vec2(0.151,0.0),foot)+vec2(0.151,0.0);
			angle += foot;
		}
		if(part>4.5) {
			v.yz = swing(v.yz-vec2(0.679,0.0),knee)+vec2(0.679,0.0);
			angle += knee;
		}
		v.yz = swing(v.yz-vec2(1.264,0.0),hip)+vec2(1.264,0.0);
		angle += hip;
	} else if (part>0.5) {
		angle = -side*stride*0.336;
		v.yz = swing(v.yz-vec2(1.93,0.0),angle)+vec2(1.93,0.0);
	}
	v.xz = swing(v.xz, -0.071*stride);
	v.yz = swing(v.yz-vec2(1.28,0.0),0.057)+vec2(1.28,0.0);
	v.y += 0.062*abs(cos(t));
	VERTEX = v;
	NORMAL.yz = swing(NORMAL.yz,angle+0.057);
	NORMAL.xz = swing(NORMAL.xz,-0.071*stride);
}
void fragment(){
	ALBEDO = pigment;
	ROUGHNESS = 0.84;
}
