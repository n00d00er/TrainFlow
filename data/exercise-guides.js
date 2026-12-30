/**
 * TrainFlow – Visuelle Übungsanleitungen & Muskel-Körperkarte (v1.0.0)
 * 100 % offline: 41 2-Phasen-SVG-Bewegungsillustrationen, anatomische Muskelkarte
 * und anfängerfreundliche Schritt-für-Schritt-Erklärungen für alle 84 Übungen.
 */

import { SCIENCE_RULES } from './science-rules.js';
import { findExerciseById, matchExerciseByName } from './exercises.js';

export const EXERCISE_SCENES = {"chest_press_machine":{"p1":{"head":[46,34],"sh":[48,50],"hip":[54,84],"knee":[88,84],"foot":[90,114],"el":[42,68],"hand":[66,58],"equip":[["seat",40,88,42],["backrest",36,36,40,88],["handle",68,46,68,68],["arrow",74,56,108,56]]},"p2":{"head":[46,34],"sh":[48,50],"hip":[54,84],"knee":[88,84],"foot":[90,114],"el":[78,56],"hand":[108,56],"equip":[["seat",40,88,42],["backrest",36,36,40,88],["handle",110,44,110,66],["arrow",108,56,74,56]]}},"bench_press_flat":{"p1":{"head":[34,76],"sh":[52,78],"hip":[92,78],"knee":[116,86],"foot":[116,114],"el":[54,96],"hand":[58,64],"equip":[["bench",26,86,84],["plate",58,64,10],["bar",44,64,72,64],["arrow",78,66,78,30]]},"p2":{"head":[34,76],"sh":[52,78],"hip":[92,78],"knee":[116,86],"foot":[116,114],"el":[54,54],"hand":[56,28],"equip":[["bench",26,86,84],["plate",56,28,10],["bar",42,28,70,28],["arrow",78,30,78,66]]}},"incline_press":{"p1":{"head":[42,46],"sh":[54,60],"hip":[88,84],"knee":[114,88],"foot":[116,114],"el":[50,80],"hand":[66,54],"equip":[["incline_bench",32,48,80,88,110],["plate",66,54,9],["arrow",76,50,92,22]]},"p2":{"head":[42,46],"sh":[54,60],"hip":[88,84],"knee":[114,88],"foot":[116,114],"el":[68,42],"hand":[82,22],"equip":[["incline_bench",32,48,80,88,110],["plate",82,22,9],["arrow",92,24,76,52]]}},"pushup":{"p1":{"head":[126,64],"sh":[110,72],"hip":[70,84],"knee":[46,96],"foot":[24,112],"el":[104,92],"hand":[112,112],"equip":[["floor",14,115,146],["arrow",134,74,134,100]]},"p2":{"head":[128,92],"sh":[110,96],"hip":[70,102],"knee":[46,108],"foot":[24,112],"el":[96,90],"hand":[112,112],"equip":[["floor",14,115,146],["arrow",134,100,134,70]]}},"dips":{"p1":{"head":[86,28],"sh":[82,42],"hip":[76,74],"knee":[70,98],"foot":[56,106],"el":[80,58],"hand":[80,74],"equip":[["dipbar",54,74,108],["arrow",114,42,114,74]]},"p2":{"head":[92,50],"sh":[84,64],"hip":[72,90],"knee":[64,106],"foot":[50,112],"el":[62,56],"hand":[80,74],"equip":[["dipbar",54,74,108],["arrow",114,74,114,42]]}},"fly_machine":{"p1":{"head":[80,26],"shL":[64,44],"shR":[96,44],"hipL":[70,82],"hipR":[90,82],"kneeL":[62,100],"kneeR":[98,100],"footL":[62,114],"footR":[98,114],"elL":[40,48],"handL":[26,44],"elR":[120,48],"handR":[134,44],"front":true,"equip":[["pad_back",66,38,28,46],["arrow",30,32,68,32],["arrow",130,32,92,32]]},"p2":{"head":[80,26],"shL":[64,44],"shR":[96,44],"hipL":[70,82],"hipR":[90,82],"kneeL":[62,100],"kneeR":[98,100],"footL":[62,114],"footR":[98,114],"elL":[58,56],"handL":[74,52],"elR":[102,56],"handR":[86,52],"front":true,"equip":[["pad_back",66,38,28,46],["arrow",64,32,32,32],["arrow",96,32,128,32]]}},"db_fly":{"p1":{"head":[36,76],"sh":[54,78],"hip":[92,78],"knee":[116,86],"foot":[116,114],"el":[54,54],"hand":[54,28],"equip":[["bench",28,86,84],["db",54,28],["arrow",48,30,34,56]]},"p2":{"head":[36,76],"sh":[54,78],"hip":[92,78],"knee":[116,86],"foot":[116,114],"el":[46,90],"hand":[34,74],"equip":[["bench",28,86,84],["db",34,74],["arrow",34,64,50,34]]}},"shoulder_press":{"p1":{"head":[68,34],"sh":[68,50],"hip":[70,84],"knee":[98,84],"foot":[98,114],"el":[58,64],"hand":[68,46],"equip":[["seat",54,88,38],["backrest",56,36,58,88],["db",68,46],["arrow",88,48,88,16]]},"p2":{"head":[68,34],"sh":[68,50],"hip":[70,84],"knee":[98,84],"foot":[98,114],"el":[68,34],"hand":[68,16],"equip":[["seat",54,88,38],["backrest",56,36,58,88],["db",68,16],["arrow",88,18,88,48]]}},"standing_ohp":{"p1":{"head":[76,26],"sh":[76,42],"hip":[76,74],"knee":[78,96],"foot":[78,114],"el":[82,58],"hand":[88,42],"equip":[["floor",20,116,140],["plate",88,42,8],["arrow",110,44,110,14]]},"p2":{"head":[76,26],"sh":[76,42],"hip":[76,74],"knee":[78,96],"foot":[78,114],"el":[78,28],"hand":[78,14],"equip":[["floor",20,116,140],["plate",78,14,8],["arrow",110,14,110,44]]}},"lateral_raise":{"p1":{"head":[80,22],"shL":[64,40],"shR":[96,40],"hipL":[70,74],"hipR":[90,74],"kneeL":[68,94],"kneeR":[92,94],"footL":[66,114],"footR":[94,114],"elL":[58,58],"handL":[56,74],"elR":[102,58],"handR":[104,74],"front":true,"equip":[["db",56,74],["db",104,74],["arrow",48,68,26,42],["arrow",112,68,134,42]]},"p2":{"head":[80,22],"shL":[64,40],"shR":[96,40],"hipL":[70,74],"hipR":[90,74],"kneeL":[68,94],"kneeR":[92,94],"footL":[66,114],"footR":[94,114],"elL":[44,44],"handL":[24,42],"elR":[116,44],"handR":[136,42],"front":true,"equip":[["db",24,42],["db",136,42],["arrow",28,50,48,72],["arrow",132,50,112,72]]}},"reverse_fly":{"p1":{"head":[80,26],"shL":[64,44],"shR":[96,44],"hipL":[70,82],"hipR":[90,82],"kneeL":[62,100],"kneeR":[98,100],"footL":[62,114],"footR":[98,114],"elL":[62,56],"handL":[72,54],"elR":[98,56],"handR":[88,54],"front":true,"equip":[["pad_back",68,42,24,40],["arrow",64,32,28,36],["arrow",96,32,132,36]]},"p2":{"head":[80,26],"shL":[64,44],"shR":[96,44],"hipL":[70,82],"hipR":[90,82],"kneeL":[62,100],"kneeR":[98,100],"footL":[62,114],"footR":[98,114],"elL":[42,46],"handL":[24,44],"elR":[118,46],"handR":[136,44],"front":true,"equip":[["pad_back",68,42,24,40],["arrow",30,34,64,32],["arrow",130,34,96,32]]}},"face_pull":{"p1":{"head":[104,28],"sh":[104,44],"hip":[104,76],"knee":[106,96],"foot":[106,114],"el":[78,44],"hand":[52,42],"equip":[["tower",22,18,116],["cable",26,38,52,42],["arrow",54,30,88,30]]},"p2":{"head":[104,28],"sh":[104,44],"hip":[104,76],"knee":[106,96],"foot":[106,114],"el":[112,38],"hand":[96,30],"equip":[["tower",22,18,116],["cable",26,38,96,30],["arrow",88,30,54,30]]}},"external_rotation":{"p1":{"head":[92,26],"sh":[92,44],"hip":[92,76],"knee":[94,96],"foot":[94,114],"el":[92,64],"hand":[70,64],"equip":[["tower",26,18,116],["cable",30,64,70,64],["arrow",72,52,112,52]]},"p2":{"head":[92,26],"sh":[92,44],"hip":[92,76],"knee":[94,96],"foot":[94,114],"el":[92,64],"hand":[116,60],"equip":[["tower",26,18,116],["cable",30,64,116,60],["arrow",112,52,72,52]]}},"seated_row":{"p1":{"head":[104,34],"sh":[96,50],"hip":[102,84],"knee":[70,84],"foot":[46,96],"el":[70,56],"hand":[44,60],"equip":[["tower",22,24,114],["seat",86,88,36],["cable",26,60,44,60],["arrow",48,46,86,46]]},"p2":{"head":[110,34],"sh":[106,50],"hip":[102,84],"knee":[70,84],"foot":[46,96],"el":[122,64],"hand":[92,64],"equip":[["tower",22,24,114],["seat",86,88,36],["cable",26,60,92,64],["arrow",86,46,48,46]]}},"bent_row":{"p1":{"head":[114,42],"sh":[98,50],"hip":[62,64],"knee":[66,90],"foot":[64,114],"el":[96,74],"hand":[96,94],"equip":[["floor",20,116,140],["plate",96,94,8],["arrow",114,92,114,60]]},"p2":{"head":[114,42],"sh":[98,50],"hip":[62,64],"knee":[66,90],"foot":[64,114],"el":[86,44],"hand":[82,68],"equip":[["floor",20,116,140],["plate",82,68,8],["arrow",114,60,114,92]]}},"one_arm_row":{"p1":{"head":[116,52],"sh":[98,58],"hip":[62,62],"knee":[68,84],"foot":[54,114],"el":[96,80],"hand":[96,100],"equip":[["bench",52,86,68],["db",96,100],["arrow",114,98,114,66]]},"p2":{"head":[116,52],"sh":[98,58],"hip":[62,62],"knee":[68,84],"foot":[54,114],"el":[84,48],"hand":[80,70],"equip":[["bench",52,86,68],["db",80,70],["arrow",114,66,114,98]]}},"lat_pulldown":{"p1":{"head":[78,44],"sh":[78,58],"hip":[78,86],"knee":[104,86],"foot":[104,114],"el":[78,38],"hand":[78,20],"equip":[["seat",64,90,34],["bar",56,20,100,20],["cable",78,10,78,20],["arrow",114,22,114,56]]},"p2":{"head":[78,44],"sh":[78,58],"hip":[78,86],"knee":[104,86],"foot":[104,114],"el":[64,74],"hand":[78,54],"equip":[["seat",64,90,34],["bar",56,54,100,54],["cable",78,10,78,54],["arrow",114,56,114,22]]}},"pullover":{"p1":{"head":[104,36],"sh":[94,48],"hip":[74,74],"knee":[76,96],"foot":[76,114],"el":[72,34],"hand":[48,24],"equip":[["tower",22,18,116],["cable",26,22,48,24],["arrow",48,36,68,72]]},"p2":{"head":[104,36],"sh":[94,48],"hip":[74,74],"knee":[76,96],"foot":[76,114],"el":[86,68],"hand":[74,80],"equip":[["tower",22,18,116],["cable",26,22,74,80],["arrow",68,72,48,36]]}},"pullup":{"p1":{"head":[80,50],"sh":[80,64],"hip":[80,92],"knee":[80,106],"foot":[72,114],"el":[78,42],"hand":[80,22],"equip":[["bar",34,20,126,20],["arrow",118,68,118,32]]},"p2":{"head":[80,24],"sh":[80,38],"hip":[80,70],"knee":[80,90],"foot":[74,102],"el":[66,52],"hand":[80,22],"equip":[["bar",34,20,126,20],["arrow",118,32,118,68]]}},"biceps_curl":{"p1":{"head":[74,24],"sh":[74,40],"hip":[74,74],"knee":[76,94],"foot":[76,114],"el":[74,62],"hand":[78,82],"equip":[["floor",20,116,140],["db",78,82],["arrow",98,82,102,50]]},"p2":{"head":[74,24],"sh":[74,40],"hip":[74,74],"knee":[76,94],"foot":[76,114],"el":[74,62],"hand":[90,48],"equip":[["floor",20,116,140],["db",90,48],["arrow",102,50,98,82]]}},"preacher_curl":{"p1":{"head":[58,34],"sh":[62,50],"hip":[54,84],"knee":[78,88],"foot":[78,114],"el":[86,66],"hand":[108,82],"equip":[["seat",40,88,30],["pad_angled",76,56,102,82],["db",108,82],["arrow",118,78,104,46]]},"p2":{"head":[58,34],"sh":[62,50],"hip":[54,84],"knee":[78,88],"foot":[78,114],"el":[86,66],"hand":[88,44],"equip":[["seat",40,88,30],["pad_angled",76,56,102,82],["db",88,44],["arrow",104,46,118,78]]}},"triceps_pushdown":{"p1":{"head":[100,26],"sh":[98,42],"hip":[100,74],"knee":[102,94],"foot":[102,114],"el":[96,62],"hand":[74,56],"equip":[["tower",26,18,116],["cable",30,22,74,56],["arrow",60,56,60,86]]},"p2":{"head":[100,26],"sh":[98,42],"hip":[100,74],"knee":[102,94],"foot":[102,114],"el":[96,62],"hand":[86,84],"equip":[["tower",26,18,116],["cable",30,22,86,84],["arrow",60,86,60,56]]}},"triceps_overhead":{"p1":{"head":[86,32],"sh":[82,48],"hip":[82,78],"knee":[84,98],"foot":[84,114],"el":[86,28],"hand":[66,40],"equip":[["floor",20,116,140],["db",66,40],["arrow",68,28,106,16]]},"p2":{"head":[86,32],"sh":[82,48],"hip":[82,78],"knee":[84,98],"foot":[84,114],"el":[92,30],"hand":[102,14],"equip":[["floor",20,116,140],["db",102,14],["arrow",106,16,68,28]]}},"skullcrusher":{"p1":{"head":[36,76],"sh":[52,78],"hip":[92,78],"knee":[116,86],"foot":[116,114],"el":[46,56],"hand":[28,62],"equip":[["bench",26,86,84],["plate",28,62,7],["arrow",28,48,48,26]]},"p2":{"head":[36,76],"sh":[52,78],"hip":[92,78],"knee":[116,86],"foot":[116,114],"el":[48,54],"hand":[48,28],"equip":[["bench",26,86,84],["plate",48,28,7],["arrow",48,28,28,50]]}},"squat":{"p1":{"head":[76,24],"sh":[74,38],"hip":[72,70],"knee":[76,92],"foot":[76,114],"el":[64,50],"hand":[70,38],"equip":[["floor",20,116,140],["plate",70,38,9],["arrow",108,34,108,74]]},"p2":{"head":[86,52],"sh":[76,64],"hip":[52,88],"knee":[84,88],"foot":[76,114],"el":[66,76],"hand":[72,62],"equip":[["floor",20,116,140],["plate",72,62,9],["arrow",108,74,108,34]]}},"leg_press":{"p1":{"head":[42,68],"sh":[50,80],"hip":[76,92],"knee":[96,62],"foot":[116,52],"el":[64,92],"hand":[78,94],"equip":[["sled_seat",36,68,78,98],["sled_plate",118,38,118,68],["arrow",126,48,104,64]]},"p2":{"head":[42,68],"sh":[50,80],"hip":[76,92],"knee":[76,66],"foot":[98,64],"el":[64,92],"hand":[78,94],"equip":[["sled_seat",36,68,78,98],["sled_plate",100,50,100,80],["arrow",104,64,126,48]]}},"hack_squat":{"p1":{"head":[56,28],"sh":[62,42],"hip":[74,70],"knee":[86,92],"foot":[98,112],"el":[60,56],"hand":[68,46],"equip":[["hack_rail",44,24,84,114],["floor",20,116,140],["arrow",106,40,120,74]]},"p2":{"head":[72,56],"sh":[76,68],"hip":[84,92],"knee":[104,88],"foot":[98,112],"el":[74,80],"hand":[82,70],"equip":[["hack_rail",44,24,84,114],["floor",20,116,140],["arrow",120,74,106,40]]}},"leg_extension":{"p1":{"head":[54,32],"sh":[56,48],"hip":[62,80],"knee":[92,80],"foot":[90,112],"el":[60,68],"hand":[76,82],"equip":[["seat",50,84,42],["backrest",46,34,50,84],["roller",94,106],["arrow",98,106,128,84]]},"p2":{"head":[54,32],"sh":[56,48],"hip":[62,80],"knee":[92,80],"foot":[126,80],"el":[60,68],"hand":[76,82],"equip":[["seat",50,84,42],["backrest",46,34,50,84],["roller",124,82],["arrow",126,90,96,110]]}},"lunge_split":{"p1":{"head":[76,24],"sh":[76,40],"hip":[76,70],"knee":[92,92],"foot":[96,114],"knee2":[60,94],"foot2":[44,114],"el":[76,60],"hand":[76,78],"equip":[["floor",16,116,144],["db",76,78],["arrow",118,40,118,74]]},"p2":{"head":[78,44],"sh":[78,58],"hip":[74,86],"knee":[104,88],"foot":[104,114],"knee2":[62,108],"foot2":[40,112],"el":[78,76],"hand":[78,94],"equip":[["floor",16,116,144],["db",78,94],["arrow",118,74,118,40]]}},"hip_hinge_rdl":{"p1":{"head":[76,24],"sh":[76,40],"hip":[74,72],"knee":[76,94],"foot":[76,114],"el":[78,60],"hand":[80,76],"equip":[["floor",20,116,140],["plate",80,76,8],["arrow",64,70,40,70]]},"p2":{"head":[116,52],"sh":[100,56],"hip":[60,68],"knee":[68,92],"foot":[74,114],"el":[96,76],"hand":[92,96],"equip":[["floor",20,116,140],["plate",92,96,8],["arrow",44,66,70,66]]}},"hip_thrust":{"p1":{"head":[44,68],"sh":[54,76],"hip":[74,104],"knee":[104,86],"foot":[114,114],"el":[64,88],"hand":[74,98],"equip":[["bench_short",24,78,34],["floor",16,116,144],["plate",74,100,8],["arrow",78,92,78,62]]},"p2":{"head":[42,64],"sh":[54,74],"hip":[84,74],"knee":[114,76],"foot":[116,114],"el":[66,78],"hand":[82,74],"equip":[["bench_short",24,78,34],["floor",16,116,144],["plate",84,72,8],["arrow",86,82,86,106]]}},"leg_curl_seated":{"p1":{"head":[52,32],"sh":[54,48],"hip":[60,80],"knee":[90,80],"foot":[124,82],"el":[60,68],"hand":[76,82],"equip":[["seat",48,84,42],["backrest",44,34,48,84],["roller",122,86],["arrow",124,94,90,112]]},"p2":{"head":[52,32],"sh":[54,48],"hip":[60,80],"knee":[90,80],"foot":[76,110],"el":[60,68],"hand":[76,82],"equip":[["seat",48,84,42],["backrest",44,34,48,84],["roller",78,108],["arrow",90,112,124,92]]}},"leg_curl_lying":{"p1":{"head":[34,76],"sh":[50,82],"hip":[84,84],"knee":[112,86],"foot":[138,86],"el":[42,96],"hand":[34,102],"equip":[["bench",28,90,94],["roller",136,80],["arrow",134,74,106,50]]},"p2":{"head":[34,76],"sh":[50,82],"hip":[84,84],"knee":[112,86],"foot":[100,56],"el":[42,96],"hand":[34,102],"equip":[["bench",28,90,94],["roller",102,56],["arrow",108,52,136,76]]}},"back_extension":{"p1":{"head":[110,82],"sh":[98,74],"hip":[76,68],"knee":[60,90],"foot":[42,112],"el":[104,88],"hand":[108,82],"equip":[["pad_angled",64,74,40,114],["arrow",116,74,116,42]]},"p2":{"head":[122,40],"sh":[106,48],"hip":[76,68],"knee":[60,90],"foot":[42,112],"el":[106,62],"hand":[114,52],"equip":[["pad_angled",64,74,40,114],["arrow",116,46,116,78]]}},"calf_standing":{"p1":{"head":[78,24],"sh":[78,40],"hip":[78,70],"knee":[80,92],"foot":[76,114],"el":[78,56],"hand":[78,44],"equip":[["step_box",64,106,28,10],["arrow",110,98,110,72]]},"p2":{"head":[78,18],"sh":[78,34],"hip":[78,64],"knee":[80,86],"foot":[78,102],"el":[78,50],"hand":[78,38],"equip":[["step_box",64,106,28,10],["arrow",110,72,110,98]]}},"calf_seated":{"p1":{"head":[56,34],"sh":[58,50],"hip":[62,84],"knee":[96,86],"foot":[96,114],"el":[66,68],"hand":[84,78],"equip":[["seat",48,88,36],["step_box",88,106,24,10],["roller",96,76],["arrow",118,98,118,72]]},"p2":{"head":[56,34],"sh":[58,50],"hip":[62,84],"knee":[96,78],"foot":[96,102],"el":[66,66],"hand":[84,72],"equip":[["seat",48,88,36],["step_box",88,106,24,10],["roller",96,68],["arrow",118,72,118,98]]}},"crunch":{"p1":{"head":[48,36],"sh":[52,52],"hip":[62,84],"knee":[94,84],"foot":[96,114],"el":[64,46],"hand":[58,36],"equip":[["seat",48,88,38],["backrest",44,38,50,88],["arrow",64,34,92,50]]},"p2":{"head":[78,54],"sh":[72,64],"hip":[62,84],"knee":[94,84],"foot":[96,114],"el":[86,62],"hand":[82,52],"equip":[["seat",48,88,38],["backrest",44,38,50,88],["arrow",88,44,60,34]]}},"hanging_leg_raise":{"p1":{"head":[78,42],"sh":[78,54],"hip":[78,80],"knee":[80,98],"foot":[80,114],"el":[78,36],"hand":[78,20],"equip":[["bar",38,18,118,18],["arrow",96,104,118,76]]},"p2":{"head":[78,42],"sh":[78,54],"hip":[80,80],"knee":[108,76],"foot":[124,78],"el":[78,36],"hand":[78,20],"equip":[["bar",38,18,118,18],["arrow",118,86,94,108]]}},"plank":{"p1":{"head":[124,84],"sh":[108,88],"hip":[72,92],"knee":[46,100],"foot":[24,112],"el":[106,110],"hand":[124,112],"equip":[["floor",14,115,146],["hold_ring",72,70]]},"p2":{"head":[124,84],"sh":[108,88],"hip":[72,92],"knee":[46,100],"foot":[24,112],"el":[106,110],"hand":[124,112],"equip":[["floor",14,115,146],["hold_ring",72,70]]}},"pallof_press":{"p1":{"head":[92,26],"sh":[92,42],"hip":[92,74],"knee":[94,94],"foot":[94,114],"el":[88,58],"hand":[76,56],"equip":[["tower",24,18,116],["cable",28,56,76,56],["arrow",76,44,48,44]]},"p2":{"head":[92,26],"sh":[92,42],"hip":[92,74],"knee":[94,94],"foot":[94,114],"el":[72,54],"hand":[52,56],"equip":[["tower",24,18,116],["cable",28,56,52,56],["arrow",48,44,76,44]]}},"dead_bug":{"p1":{"head":[34,104],"sh":[50,108],"hip":[84,108],"knee":[86,82],"foot":[110,82],"el":[52,86],"hand":[52,66],"equip":[["floor",14,115,146],["arrow",56,64,32,88],["arrow",112,86,138,102]]},"p2":{"head":[34,104],"sh":[50,108],"hip":[84,108],"knee":[112,102],"foot":[136,106],"el":[38,94],"hand":[22,98],"equip":[["floor",14,115,146],["arrow",32,88,56,64],["arrow",138,100,112,84]]}}};

export const EXERCISE_GUIDES = {
  "chest_press_machine": {
    "scene": "chest_press_machine",
    "setup": "Sitzhöhe so einstellen, dass die Griffe auf Höhe der mittleren Brust liegen. Rücken und Schulterblätter fest an die Lehne drücken.",
    "steps": [
      "Griffe fest umschließen, Handgelenke gerade halten und Ellbogen leicht nach unten (~45°) abwinkeln.",
      "Ausatmen und die Griffe kontrolliert nach vorn drücken, bis die Arme fast gestreckt sind.",
      "Langsam (2–3 Sek.) zurückführen, bis eine spürbare Dehnung in der Brust entsteht."
    ],
    "mistakes": [
      "Schultern beim Drücken von der Lehne nach vorn lösen",
      "Ellbogen auf 90° hochziehen (belastet die Schulter)"
    ]
  },
  "barbell_bench_press": {
    "scene": "bench_press_flat",
    "setup": "Flach auf die Bank legen, Augen direkt unter der Stange. Füße fest am Boden, Schulterblätter hinten zusammenziehen.",
    "steps": [
      "Stange etwas breiter als schulterbreit greifen, herausheben und stabil über der Brust halten.",
      "Kontrolliert zur unteren Brust absenken (Ellbogen ~45° vom Körper), kurz stoppen.",
      "Kraftvoll und stabil wieder senkrecht nach oben drücken."
    ],
    "mistakes": [
      "Stange auf der Brust abprallen lassen",
      "Gesäß von der Bank abheben oder Handgelenke abknicken"
    ]
  },
  "db_bench_press": {
    "scene": "bench_press_flat",
    "setup": "Mit je einer Kurzhantel auf die Flachbank legen. Füße stabil aufsetzen, Schulterblätter nach hinten-unten fixieren.",
    "steps": [
      "Hanteln über der Brust starten, Handflächen zeigen nach vorn oder leicht eingedreht.",
      "Kontrolliert neben die Brust absenken, bis eine angenehme tiefe Dehnung spürbar ist.",
      "In einem leichten Bogen wieder nach oben drücken, ohne die Hanteln aneinanderzuschlagen."
    ],
    "mistakes": [
      "Zu wenig Tiefe nutzen",
      "Ellbogen komplett waagerecht abspreizen"
    ]
  },
  "pushups": {
    "scene": "pushup",
    "setup": "Hände etwas breiter als schulterbreit auf dem Boden aufsetzen, Körper von Kopf bis Ferse wie ein Brett anspannen.",
    "steps": [
      "Bauch und Gesäß fest anspannen, Ellbogen beim Absenken schräg nach hinten (~45°) führen.",
      "Brust kontrolliert bis knapp über den Boden absenken.",
      "Gleichmäßig wieder hochdrücken, ohne im unteren Rücken durchzuhängen."
    ],
    "mistakes": [
      "Hüfte hängt durch oder Po steht zu hoch",
      "Kopf nach unten hängen lassen (halbe Wiederholungen)"
    ]
  },
  "dips_chest": {
    "scene": "dips",
    "setup": "In den Barren stützen, Schultern bewusst nach unten drücken und den Oberkörper leicht nach vorn neigen.",
    "steps": [
      "Beine leicht angewinkelt kreuzen, Oberkörper stabil nach vorn geneigt halten.",
      "Kontrolliert absenken, bis die Oberarme etwa waagerecht sind (nur so tief wie schmerzfrei).",
      "Kräftig wieder nach oben drücken, ohne die Schultern hochzuziehen."
    ],
    "mistakes": [
      "Zu tief in ein Ziehen an der vorderen Schulter fallen",
      "Mit Schwung aus den Beinen hochwippen"
    ]
  },
  "incline_press_machine": {
    "scene": "incline_press",
    "setup": "Sitzhöhe so wählen, dass die Griffe etwa auf Höhe der oberen Brust starten. Schulterblätter fest an der Lehne.",
    "steps": [
      "Griffe stabil fassen, Ellbogen leicht unterhalb der Schulterlinie halten.",
      "Schräg nach oben drücken, bis die Arme fast durchgestreckt sind.",
      "Langsam in die Dehnung zurückführen, ohne die Spannung unten ganz zu verlieren."
    ],
    "mistakes": [
      "Sitz zu hoch oder zu tief eingestellt",
      "Schultern beim Drücken zu den Ohren ziehen"
    ]
  },
  "db_incline_press": {
    "scene": "incline_press",
    "setup": "Lehne auf ca. 30° einstellen (nicht zu steil). Füße stabil am Boden, Hanteln auf Höhe der oberen Brust bereitstellen.",
    "steps": [
      "Schulterblätter an die Lehne drücken und Brust leicht aufrichten.",
      "Hanteln kontrolliert tief neben die obere Brust absenken.",
      "Sauber nach oben drücken und kurz über der oberen Brust zusammenführen."
    ],
    "mistakes": [
      "Bank auf 45–60° (wird eher zur Schulterübung)",
      "Unterer Rücken hebt stark ab"
    ]
  },
  "barbell_incline_press": {
    "scene": "incline_press",
    "setup": "Auf der 30°-Schrägbank positionieren, Stange etwas breiter als schulterbreit fest greifen.",
    "steps": [
      "Stange sicher herausheben und ruhig über der oberen Brust stabilisieren.",
      "Kontrolliert bis knapp über das Schlüsselbein absenken.",
      "Aus der oberen Brust gerade nach oben drücken."
    ],
    "mistakes": [
      "Stange zu weit Richtung Hals oder Bauch absenken",
      "Handgelenke nach hinten abknicken"
    ]
  },
  "butterfly_machine": {
    "scene": "fly_machine",
    "setup": "Sitz so einstellen, dass Griffe und Schultern auf einer Höhe sind. Rücken bleibt durchgehend am Polster.",
    "steps": [
      "Arme mit ganz leichter, fester Ellbogenbeuge seitlich an den Griffen/Polstern anlegen.",
      "Arme in einem weiten Bogen vor der Brust zusammenführen und kurz anspannen.",
      "Langsam (2–3 Sek.) wieder öffnen, bis die Brust sanft gedehnt wird."
    ],
    "mistakes": [
      "Arme wie beim Drücken stark beugen",
      "Schultern beim Schließen nach vorn einrollen"
    ]
  },
  "cable_fly_mid": {
    "scene": "fly_machine",
    "setup": "Beide Kabel auf Brusthöhe einstellen, Griffe fassen und einen stabilen Schritt nach vorn in den Ausfallschritt gehen.",
    "steps": [
      "Oberkörper leicht vorbeugen, Brust stolz halten, Ellbogen minimal gebeugt fixieren.",
      "Hände in einer großen Umarmungsbewegung vor der Brust zusammenführen.",
      "Kontrolliert zurückführen, bis ein guter Dehnreiz in der Brust spürbar ist."
    ],
    "mistakes": [
      "Gewicht mit Schwung aus dem Oberkörper bewegen",
      "Arme zu weit hinter den Körper reißen"
    ]
  },
  "cable_fly_high_low": {
    "scene": "fly_machine",
    "setup": "Kabel ganz oben einhängen, Griffe fassen, einen Schritt nach vorn treten und leicht vorbeugen.",
    "steps": [
      "Ellbogen leicht gebeugt und stabil halten.",
      "Hände diagonal nach vorn-unten vor die Hüfte zusammenführen.",
      "Langsam wieder schräg nach oben-außen öffnen."
    ],
    "mistakes": [
      "Aus den Armen drücken statt sauber zu ziehen/schließen",
      "Rücken rund machen"
    ]
  },
  "db_fly": {
    "scene": "db_fly",
    "setup": "Auf der Flachbank liegen, Kurzhanteln mit zueinander zeigenden Handflächen über der Brust halten.",
    "steps": [
      "Ellbogen minimal gebeugt lassen und diese Beugung während des ganzen Satzes halten.",
      "Arme weit seitlich absenken, bis die Brust angenehm gedehnt ist.",
      "Im weiten Bogen wieder nach oben führen (kurz vor der Senkrechten stoppen, damit Spannung bleibt)."
    ],
    "mistakes": [
      "Zu schweres Gewicht nehmen und in die Schulter fallen",
      "Arme unten zu tief durchsacken lassen"
    ]
  },
  "db_shoulder_press": {
    "scene": "shoulder_press",
    "setup": "Aufrecht auf einer steilen Bank (~75–85°) sitzen, Rücken stabil anlehnen, Kurzhanteln auf Ohrhöhe halten.",
    "steps": [
      "Ellbogen leicht vor dem Körper (~30°) statt komplett seitlich nach außen halten.",
      "Hanteln kontrolliert über den Kopf drücken, ohne die Schultern hochzuziehen.",
      "Langsam wieder bis auf Ohr-/Schulterhöhe absenken."
    ],
    "mistakes": [
      "Starkes Hohlkreuz machen",
      "Hanteln oben laut zusammenknallen"
    ]
  },
  "shoulder_press_machine": {
    "scene": "shoulder_press",
    "setup": "Sitzhöhe so wählen, dass die Griffe auf Höhe der Ohren/Schultern starten. Rücken fest an der Lehne.",
    "steps": [
      "Griffe fest umschließen, Unterarme stehen senkrecht unter den Händen.",
      "Kontrolliert nach oben drücken, kurz vor voller Streckung stoppen.",
      "Langsam wieder in die Ausgangsposition absenken."
    ],
    "mistakes": [
      "Nacken verkrampfen und Kopf nach vorn schieben",
      "Gewicht unten unkontrolliert aufschlagen lassen"
    ]
  },
  "barbell_ohp": {
    "scene": "standing_ohp",
    "setup": "Hüftbreit stehen, Langhantel etwas breiter als schulterbreit greifen und vorn auf der oberen Brust ablegen.",
    "steps": [
      "Bauch und Gesäß fest anspannen (schützt den unteren Rücken).",
      "Stange nah am Gesicht senkrecht nach oben drücken; Kopf leicht nach vorn schieben, sobald die Stange vorbei ist.",
      "Kontrolliert wieder bis zum Schlüsselbein absenken."
    ],
    "mistakes": [
      "Ins Hohlkreuz ausweichen",
      "Mit den Beinen Schwung holen (wird sonst Push Press)"
    ]
  },
  "landmine_press": {
    "scene": "standing_ohp",
    "setup": "Langhantel-Ende in der Ecke/Landmine fixieren, anderes Ende einarmig vor der Schulter halten, leichter Ausfallschritt.",
    "steps": [
      "Rumpf fest anspannen, Ellbogen nah vor dem Körper halten.",
      "Stange in einem natürlichen schrägen Bogen nach vorn-oben drücken.",
      "Kontrolliert wieder vor die Schulter absenken."
    ],
    "mistakes": [
      "Oberkörper zur Seite wegdrehen",
      "Hüfte nach vorn kippen"
    ]
  },
  "cable_lateral_raise": {
    "scene": "lateral_raise",
    "setup": "Kabelzug auf Hüft- bis Handgelenkshöhe einstellen, seitlich zum Turm stehen und den Griff mit der äußeren Hand fassen.",
    "steps": [
      "Arm fast gestreckt (leichte Beuge im Ellbogen) leicht schräg nach vorn (~20°) anheben.",
      "Nur bis etwa Schulterhöhe heben, Handgelenk bleibt gerade.",
      "Langsam und unter Spannung bis vor den Körper zurückführen."
    ],
    "mistakes": [
      "Mit dem Oberkörper Schwung holen",
      "Arm deutlich über Schulterhöhe reißen (aktiviert eher den Nacken)"
    ]
  },
  "db_lateral_raise": {
    "scene": "lateral_raise",
    "setup": "Aufrecht stehen, je eine leichte Kurzhantel seitlich am Körper halten, Schultern locker nach unten ziehen.",
    "steps": [
      "Arme leicht gebeugt seitlich und minimal nach vorn (~20°) bis auf Schulterhöhe anheben.",
      "Bewegung bewusst aus den Ellbogen führen, nicht aus den Händen.",
      "Langsam (2–3 Sek.) wieder absenken, kurz vor dem Körper stoppen."
    ],
    "mistakes": [
      "Zu viel Gewicht und Schwung aus dem Rücken",
      "Schultern Richtung Ohren hochziehen"
    ]
  },
  "lateral_raise_machine": {
    "scene": "lateral_raise",
    "setup": "Sitzhöhe so einstellen, dass dein Schultergelenk genau auf Höhe der Maschinen-Drehachse liegt.",
    "steps": [
      "Unterarme locker an die Polster legen, Brust aufrecht halten.",
      "Ellbogen seitlich bis auf Schulterhöhe nach außen-oben drücken.",
      "Kontrolliert absenken, ohne das Gewicht komplett abzusetzen."
    ],
    "mistakes": [
      "Sitzhöhe falsch eingestellt",
      "Mit dem Nacken statt der seitlichen Schulter ziehen"
    ]
  },
  "butterfly_reverse": {
    "scene": "reverse_fly",
    "setup": "Umgekehrt mit der Brust ans Polster setzen, Sitz so einstellen, dass Griffe auf Schulterhöhe liegen.",
    "steps": [
      "Arme fast gestreckt (minimal gebeugt) nach vorn an die Griffe legen.",
      "Arme weit nach außen-hinten führen, ohne die Schultern hochzuziehen.",
      "Langsam zurückführen und Spannung in der hinteren Schulter halten."
    ],
    "mistakes": [
      "Oberkörper vom Polster lösen",
      "Mit zu viel Gewicht nur die Schulterblätter zusammenreißen"
    ]
  },
  "face_pulls": {
    "scene": "face_pull",
    "setup": "Seil am Kabelzug etwa auf Gesichts- bis Stirnhöhe einstellen, Seilenden greifen und 2 Schritte zurücktreten.",
    "steps": [
      "Stabil stehen, Rumpf anspannen, Arme vorn lang strecken.",
      "Seil Richtung Stirn ziehen und dabei die Hände nach außen drehen (Doppel-Bizeps-Position).",
      "Kurz hinten halten, dann langsam wieder nach vorn führen."
    ],
    "mistakes": [
      "Zu schweres Gewicht mit Zurücklehnen",
      "Ellbogen tiefer als die Handgelenke hängen lassen"
    ]
  },
  "db_reverse_fly": {
    "scene": "reverse_fly",
    "setup": "Mit geradem Rücken weit vorbeugen (oder brustgestützt auf einer 30°-Schrägbank liegen), leichte Kurzhanteln hängen lassen.",
    "steps": [
      "Arme minimal gebeugt seitlich weit nach außen-oben anheben.",
      "Fokus auf die Rückseite der Schulter, kurz oben spannen.",
      "Langsam wieder nach unten führen."
    ],
    "mistakes": [
      "Oberkörper bei jeder Wiederholung hochwippen",
      "Rücken einrunden"
    ]
  },
  "cable_external_rotation": {
    "scene": "external_rotation",
    "setup": "Kabel auf Ellbogenhöhe einstellen, seitlich zum Turm stehen, äußeren Arm 90° anwinkeln und Ellbogen am Körper lassen.",
    "steps": [
      "Kleines Handtuch zwischen Ellbogen und Rippen hilft, den Arm ruhig zu halten.",
      "Unterarm langsam nach außen rotieren, bis er seitlich vom Körper wegzeigt.",
      "Kontrolliert wieder vor den Bauch zurückführen."
    ],
    "mistakes": [
      "Ellbogen vom Körper wegbewegen",
      "Zu viel Gewicht wählen (Prehab-Übung!)"
    ]
  },
  "band_pull_aparts": {
    "scene": "reverse_fly",
    "setup": "Aufrecht stehen, Widerstandsband schulterbreit vor der Brust mit gestreckten Armen greifen.",
    "steps": [
      "Schultern tief und entspannt lassen.",
      "Band kontrolliert seitlich auseinanderziehen, bis es die Brust berührt.",
      "Langsam wieder in die Startposition zurückführen."
    ],
    "mistakes": [
      "Ins Hohlkreuz fallen",
      "Schultern zu den Ohren ziehen"
    ]
  },
  "row_machine_neutral": {
    "scene": "seated_row",
    "setup": "Brustpolster so einstellen, dass du die Griffe mit leicht vorgelehnten Schultern gerade gut erreichst.",
    "steps": [
      "Brust durchgehend fest am Polster lassen.",
      "Ellbogen nah am Körper nach hinten ziehen und Schulterblätter am Ende sauber zusammenführen.",
      "Langsam nach vorn strecken und die Schulterblätter vorn voll dehnen."
    ],
    "mistakes": [
      "Brust beim Ziehen vom Polster lösen",
      "Arme vor dem Ziehen einknicken (zieht zu sehr aus dem Bizeps)"
    ]
  },
  "cable_row_seated": {
    "scene": "seated_row",
    "setup": "Auf die Ruderbank setzen, Füße gegen die Platten, Knie leicht gebeugt und Rücken gerade aufrichten.",
    "steps": [
      "Griff fassen, Schultern vorn bewusst etwas nachgeben für volle Rückendehnung.",
      "Griff Richtung Bauchnabel ziehen, Brust dabei stolz aufrichten.",
      "Kontrolliert wieder nach vorn führen, ohne den Oberkörper stark vor- und zurückzuwippen."
    ],
    "mistakes": [
      "Starkes Zurücklehnen mit Schwung",
      "Runder unterer Rücken beim Vorbeugen"
    ]
  },
  "cable_row_wide": {
    "scene": "seated_row",
    "setup": "Breite Ruderstange am Kabelzug greifen, aufrecht sitzen, Füße fest abstützen.",
    "steps": [
      "Ellbogen auf ca. 60° abgespreizt Richtung untere Brust nach hinten ziehen.",
      "Schulterblätter am Ende der Bewegung aktiv zusammendrücken.",
      "Langsam wieder nach vorn in die volle Dehnung führen."
    ],
    "mistakes": [
      "Schultern hochziehen Richtung Ohren",
      "Schwung aus dem unteren Rücken holen"
    ]
  },
  "chest_supported_db_row": {
    "scene": "one_arm_row",
    "setup": "Bauchlage auf einer ca. 30°-Schrägbank, Kurzhanteln unterhalb der Schultern hängen lassen.",
    "steps": [
      "Brust fest auf der Bank halten (schont den unteren Rücken komplett).",
      "Hanteln über die Ellbogen nach hinten-oben Richtung Hüfte ziehen.",
      "Kontrolliert wieder vollständig nach unten in die Dehnung absenken."
    ],
    "mistakes": [
      "Brust von der Bank abheben",
      "Hanteln zu weit vorn Richtung Schulter statt Richtung Hüfte ziehen"
    ]
  },
  "one_arm_db_row": {
    "scene": "one_arm_row",
    "setup": "Ein Knie und die gleiche Hand stabil auf eine Flachbank stützen, Rücken gerade und fast waagerecht.",
    "steps": [
      "Kurzhantel mit dem freien Arm lang nach unten aushängen lassen.",
      "Hantel in einem leichten Bogen Richtung Hüfte nach hinten-oben ziehen.",
      "Kontrolliert wieder in die volle Dehnung absenken."
    ],
    "mistakes": [
      "Oberkörper bei jeder Wiederholung stark aufdrehen",
      "Gerade nach oben zur Schulter statt zur Hüfte ziehen"
    ]
  },
  "barbell_row": {
    "scene": "bent_row",
    "setup": "Schulterbreit stehen, Langhantel greifen, Knie leicht beugen und Oberkörper mit geradem Rücken auf ~45° vorbeugen.",
    "steps": [
      "Bauch fest anspannen, Blick schräg nach vorn-unten (Nacken neutral).",
      "Stange kontrolliert Richtung Bauchnabel/untere Rippen ziehen.",
      "Langsam wieder absenken, während der Oberkörperwinkel stabil bleibt."
    ],
    "mistakes": [
      "Unterer Rücken wird rund",
      "Zu aufrecht stehen und Gewicht hochreißen"
    ]
  },
  "tbar_row_supported": {
    "scene": "seated_row",
    "setup": "Bauch und Brust stabil auf das Polster legen, Füße sicher auf den Fußplatten abstellen.",
    "steps": [
      "Griffe fassen, Gewicht anheben und Schultern vorn kurz dehnen.",
      "Ellbogen sauber nach hinten ziehen und kurz oben halten.",
      "Kontrolliert wieder absenken, ohne das Gewicht unten aufknallen zu lassen."
    ],
    "mistakes": [
      "Mit der Brust vom Polster abheben",
      "Zu kurze Bewegung ohne Dehnung"
    ]
  },
  "lat_pulldown_machine": {
    "scene": "lat_pulldown",
    "setup": "Oberschenkel unter das Polster klemmen, aufrecht sitzen und die Griffe oben greifen.",
    "steps": [
      "Arme oben vollständig strecken, um den Latissimus zu dehnen.",
      "Zuerst Schultern leicht nach unten ziehen, dann Ellbogen senkrecht Richtung Hüfte herunterziehen.",
      "Langsam wieder nach oben führen."
    ],
    "mistakes": [
      "Stark nach hinten kippen",
      "Bewegung nur aus den Armen statt aus dem Rücken einleiten"
    ]
  },
  "lat_pulldown_wide": {
    "scene": "lat_pulldown",
    "setup": "Stange etwas breiter als schulterbreit greifen (nicht extrem breit), Oberschenkel fest unter dem Polster.",
    "steps": [
      "Oberkörper minimal zurücklehnen (~10–15°), Brust leicht zur Decke heben.",
      "Stange kontrolliert bis zum oberen Brustbein herunterziehen.",
      "Langsam wieder ganz nach oben in die volle Streckung führen."
    ],
    "mistakes": [
      "Stange hinter den Nacken ziehen (Schulterrisiko)",
      "Mit Schwung weit nach hinten fallen"
    ]
  },
  "lat_pulldown_close": {
    "scene": "lat_pulldown",
    "setup": "Engen V-Griff/Parallelgriff einhängen, Knie unter dem Polster fixieren.",
    "steps": [
      "Arme oben komplett lang machen.",
      "Ellbogen eng am Körper nach unten Richtung Hüfte ziehen, Griff bis zur Brust.",
      "Kontrolliert und langsam wieder nach oben in die Dehnung."
    ],
    "mistakes": [
      "Schultern am unteren Punkt nach vorn einrollen",
      "Zu kurz nach oben strecken"
    ]
  },
  "overhead_pull_machine": {
    "scene": "pullover",
    "setup": "Stange oder Seil am oberen Kabelzug greifen, leicht zurücktreten und Oberkörper leicht vorbeugen.",
    "steps": [
      "Arme fast gestreckt (minimale feste Beuge im Ellbogen) über Kopf starten.",
      "Stange in einem großen Bogen nach unten bis an die Oberschenkel ziehen.",
      "Langsam wieder nach oben führen, bis eine deutliche Dehnung im seitlichen Rücken entsteht."
    ],
    "mistakes": [
      "Ellbogen stark beugen (wird sonst zum Trizepsdrücken)",
      "Ins Hohlkreuz kippen"
    ]
  },
  "db_pullover": {
    "scene": "db_fly",
    "setup": "Auf der Flachbank liegen, eine Kurzhantel mit beiden Händen sicher über der Brust halten.",
    "steps": [
      "Rumpf leicht anspannen, Arme minimal gebeugt fixieren.",
      "Hantel langsam hinter den Kopf absenken, nur so weit wie die Schulter schmerzfrei bleibt.",
      "Aus dem Latissimus wieder über die Brust zurückziehen."
    ],
    "mistakes": [
      "Zu tief ins schmerzhafte Schulter-Ziehen gehen",
      "Rücken stark von der Bank ins Hohlkreuz heben"
    ]
  },
  "pullups": {
    "scene": "pullup",
    "setup": "Stange etwas breiter als schulterbreit im Obergriff (Handrücken zu dir) fassen und sauber aushängen.",
    "steps": [
      "Schultern aktiv nach unten ziehen und Rumpf leicht anspannen.",
      "Brust Richtung Stange ziehen, bis das Kinn klar über der Stange ist.",
      "Kontrolliert (2–3 Sek.) wieder in den vollen Hang absenken."
    ],
    "mistakes": [
      "Mit den Beinen strampeln/schwungholen",
      "Unten nicht ganz strecken"
    ]
  },
  "chinups": {
    "scene": "pullup",
    "setup": "Stange schulterbreit im Untergriff (Handflächen zu dir) greifen und ruhig aushängen.",
    "steps": [
      "Schultern aktivieren und Körper stabil halten.",
      "Ellbogen nach unten-vorn ziehen, bis das Kinn über der Stange ist.",
      "Langsam und kontrolliert wieder voll aushängen."
    ],
    "mistakes": [
      "Halbe Wiederholungen ohne Streckung",
      "Kinn überstreckt nach oben recken statt Brust zu heben"
    ]
  },
  "assisted_pullups": {
    "scene": "pullup",
    "setup": "Hilfsgewicht so einstellen, dass du 8–12 saubere Wiederholungen schaffst (mehr Gewicht = leichter!).",
    "steps": [
      "Auf das Polster knien oder steigen und oben voll aushängen.",
      "Sauber nach oben ziehen, bis das Kinn über den Griffen liegt.",
      "Langsam wieder komplett absenken."
    ],
    "mistakes": [
      "Vom Polster abspringen",
      "Schultern oben nach vorn einfallen lassen"
    ]
  },
  "biceps_cable_curl": {
    "scene": "biceps_curl",
    "setup": "Kabel ganz unten einhängen, gerade Stange oder SZ-Griff fassen, aufrecht vor dem Turm stehen.",
    "steps": [
      "Ellbogen seitlich neben dem Oberkörper ruhig fixieren.",
      "Griff kontrolliert Richtung Schultern curlen und oben kurz anspannen.",
      "Langsam (2–3 Sek.) wieder ganz nach unten strecken."
    ],
    "mistakes": [
      "Oberkörper nach hinten reißen",
      "Ellbogen weit nach vorn schwingen"
    ]
  },
  "db_biceps_curl": {
    "scene": "biceps_curl",
    "setup": "Aufrecht stehen, je eine Kurzhantel seitlich am Körper mit lockeren Schultern halten.",
    "steps": [
      "Ellbogen eng neben dem Körper halten.",
      "Hanteln ohne Schwung anheben und beim Hochführen Handfläche nach oben drehen.",
      "Kontrolliert wieder fast vollständig absenken."
    ],
    "mistakes": [
      "Schwung aus Hüfte und Rücken",
      "Handgelenke nach oben abknicken"
    ]
  },
  "incline_db_curl": {
    "scene": "incline_press",
    "setup": "Auf einer 45–60°-Schrägbank anlehnen, Arme senkrecht hinter dem Oberkörper aushängen lassen.",
    "steps": [
      "Oberarme ruhig und senkrecht nach unten gerichtet lassen.",
      "Kurzhanteln sauber nach oben curlen, ohne die Ellbogen nach vorn zu ziehen.",
      "Langsam wieder in die tiefe Bizeps-Dehnung absenken."
    ],
    "mistakes": [
      "Ellbogen beim Heben weit nach vorn schwingen",
      "Schultern von der Lehne lösen"
    ]
  },
  "hammer_curl": {
    "scene": "biceps_curl",
    "setup": "Aufrecht stehen, Kurzhanteln im Neutralgriff (Daumen zeigen nach vorn/oben) halten.",
    "steps": [
      "Ellbogen ruhig an den Körperseiten halten.",
      "Hanteln im Neutralgriff kontrolliert Richtung Schultern heben.",
      "Langsam wieder vollständig absenken."
    ],
    "mistakes": [
      "Handgelenke eindrehen",
      "Schwungholen aus dem Oberkörper"
    ]
  },
  "preacher_curl_machine": {
    "scene": "preacher_curl",
    "setup": "Sitz so einstellen, dass die Achseln bequem oben auf dem Polster aufliegen und die Oberarme flach liegen.",
    "steps": [
      "Griffe fest fassen, Schultern entspannt unten lassen.",
      "Unterarme sauber nach oben beugen und kurz anspannen.",
      "Langsam absenken und kurz vor dem harten Einrasten im Ellbogen wieder umkehren."
    ],
    "mistakes": [
      "Unten unkontrolliert ins Gelenk fallen lassen",
      "Mit dem Po vom Sitz abheben"
    ]
  },
  "ez_bar_curl": {
    "scene": "biceps_curl",
    "setup": "SZ-Stange an der schrägen Griffstelle schulterbreit greifen, stabil und hüftbreit stehen.",
    "steps": [
      "Rumpf fest anspannen, Ellbogen bleiben seitlich fixiert.",
      "Stange gleichmäßig nach oben vor die Schultern curlen.",
      "Kontrolliert wieder in die Streckung absenken."
    ],
    "mistakes": [
      "Mit dem unteren Rücken nach hinten wippen",
      "Stange unten nicht weit genug absenken"
    ]
  },
  "triceps_pushdown_ez": {
    "scene": "triceps_pushdown",
    "setup": "Z-Stange am oberen Kabelzug einhängen, dicht vor den Turm stellen, Ellbogen eng an die Körperseiten legen.",
    "steps": [
      "Oberkörper minimal vorbeugen, Oberarme bleiben wie festgeschraubt am Körper.",
      "Stange kontrolliert ganz nach unten drücken, bis die Arme gestreckt sind.",
      "Langsam wieder bis etwas über 90° Ellbogenbeuge nach oben lassen."
    ],
    "mistakes": [
      "Schultern und Oberkörper nach vorn auf die Stange lehnen",
      "Ellbogen weit nach außen abspreizen"
    ]
  },
  "triceps_pushdown_rope": {
    "scene": "triceps_pushdown",
    "setup": "Seil am oberen Kabelzug greifen, Ellbogen stabil seitlich am Körper fixieren.",
    "steps": [
      "Unterarme kontrolliert nach unten drücken.",
      "Am unteren Punkt die Seilenden leicht seitlich auseinanderziehen für maximale Streckung.",
      "Langsam und kontrolliert zurückführen."
    ],
    "mistakes": [
      "Oberarme mitbewegen",
      "Mit dem ganzen Gewicht nach unten drücken"
    ]
  },
  "triceps_overhead_cable": {
    "scene": "triceps_overhead",
    "setup": "Seil am Kabelzug (unten oder auf Hüfthöhe) greifen, mit dem Rücken zum Turm drehen und Schritt nach vorn gehen.",
    "steps": [
      "Oberkörper leicht vorbeugen, Oberarme neben dem Kopf stabil nach vorn-oben halten.",
      "Unterarme kontrolliert nach vorn-oben strecken.",
      "Langsam tief hinter den Kopf zurückführen für starke Dehnung des langen Trizepskopfes."
    ],
    "mistakes": [
      "Ellbogen wandern stark auseinander",
      "Starkes Hohlkreuz im Stand"
    ]
  },
  "db_overhead_triceps": {
    "scene": "triceps_overhead",
    "setup": "Aufrecht sitzen oder stehen, eine Kurzhantel mit beiden Händen an der oberen Scheibe über dem Kopf halten.",
    "steps": [
      "Ellbogen zeigen nach oben und bleiben möglichst eng neben dem Kopf.",
      "Hantel langsam und tief hinter den Kopf absenken.",
      "Sauber wieder nach oben strecken."
    ],
    "mistakes": [
      "Ellbogen weit nach außen klappen",
      "Kopf stark nach vorn drücken"
    ]
  },
  "skullcrushers": {
    "scene": "skullcrusher",
    "setup": "Flach auf die Bank legen, SZ-Stange schulterbreit greifen und Arme leicht schräg nach hinten über der Stirn halten.",
    "steps": [
      "Oberarme ruhig halten (minimal nach hinten geneigt hält Dauer-Spannung).",
      "Stange kontrolliert bis knapp hinter die Stirn absenken.",
      "Aus dem Trizeps wieder sauber nach oben strecken."
    ],
    "mistakes": [
      "Ellbogen stark abspreizen",
      "Gewicht zu schnell Richtung Gesicht absenken"
    ]
  },
  "dip_machine": {
    "scene": "chest_press_machine",
    "setup": "Aufrecht hinsetzen, Rücken ans Polster, Griffe eng fassen und Ellbogen nah am Körper halten.",
    "steps": [
      "Schultern bewusst unten lassen.",
      "Griffe kontrolliert nach unten drücken, bis die Arme gestreckt sind.",
      "Langsam nach oben zurückführen, bis die Ellbogen ~90° gebeugt sind."
    ],
    "mistakes": [
      "Schultern beim Hochgehen bis zu den Ohren ziehen",
      "Zu weit nach vorn beugen"
    ]
  },
  "hack_squat": {
    "scene": "hack_squat",
    "setup": "Schultern fest unter die Polster, Rücken flach an die Lehne, Füße schulterbreit mittig bis etwas tiefer auf die Platte.",
    "steps": [
      "Sicherung lösen, tief einatmen und Rumpf anspannen.",
      "Kontrolliert (2–3 Sek.) tief beugen, Knie laufen in Richtung der Fußspitzen.",
      "Kraftvoll über den ganzen Fuß wieder nach oben drücken (Knie oben nicht hart durchschlagen)."
    ],
    "mistakes": [
      "Fersen heben von der Platte ab",
      "Knie knicken beim Hochdrücken nach innen"
    ]
  },
  "leg_press": {
    "scene": "leg_press",
    "setup": "Rücken und Gesäß fest ins Polster drücken, Füße hüft- bis schulterbreit auf die Platte, Griffe seitlich festhalten.",
    "steps": [
      "Schlitten kontrolliert absenken, Knie Richtung Fußspitzen führen.",
      "Nur so tief gehen, dass unterer Rücken und Gesäß fest im Polster bleiben.",
      "Gleichmäßig wieder hochdrücken, Knie oben leicht gebeugt lassen."
    ],
    "mistakes": [
      "Knie am obersten Punkt komplett durchdrücken/einrasten",
      "Unterer Rücken hebt unten vom Polster ab"
    ]
  },
  "barbell_back_squat": {
    "scene": "squat",
    "setup": "Stange sicher auf dem oberen Rücken/Trapez ablegen (nicht auf dem Nacken), Füße schulterbreit, Zehen leicht nach außen.",
    "steps": [
      "Tief in den Bauch einatmen und Rumpf fest machen.",
      "Gleichzeitig Hüfte nach hinten-unten und Knie nach vorn beugen, mindestens bis Oberschenkel parallel sind.",
      "Über den gesamten Fuß stabil und kräftig wieder aufstehen."
    ],
    "mistakes": [
      "Knie fallen nach innen",
      "Fersen heben ab oder Rücken rundet stark ein"
    ]
  },
  "front_squat": {
    "scene": "squat",
    "setup": "Stange vorn auf den vorderen Schultern ablegen, Ellbogen hoch nach vorn halten, aufrechter Stand.",
    "steps": [
      "Bauch anspannen und Ellbogen während der ganzen Bewegung hochhalten.",
      "Sehr aufrecht tief in die Kniebeuge absenken.",
      "Kraftvoll nach oben drücken, ohne dass die Ellbogen absinken."
    ],
    "mistakes": [
      "Ellbogen kippen nach unten (Stange rollt vor)",
      "Oberkörper kippt zu stark vor"
    ]
  },
  "goblet_squat": {
    "scene": "squat",
    "setup": "Kurzhantel senkrecht eng vor der Brust halten, Füße etwas breiter als hüftbreit, Zehen leicht nach außen.",
    "steps": [
      "Oberkörper aufrecht halten, Blick nach vorn.",
      "Zwischen die Knie tief nach unten setzen, Ellbogen zeigen Richtung Innenseite der Knie.",
      "Über die ganze Fußsohle wieder sauber aufstehen."
    ],
    "mistakes": [
      "Hantel weit weg vom Körper halten",
      "Fersen heben ab (Tipp: kleine Scheibe unter die Fersen)"
    ]
  },
  "leg_extension": {
    "scene": "leg_extension",
    "setup": "Rückenlehne so einstellen, dass deine Kniekehle genau an der Sitzkante liegt; Fußpolster liegt über dem Sprunggelenk.",
    "steps": [
      "Seitliche Griffe fest greifen, Gesäß bleibt fest auf dem Sitz.",
      "Beine kontrolliert bis in die volle Streckung anheben und oben kurz (1 Sek.) halten.",
      "Langsam (2–3 Sek.) wieder absenken."
    ],
    "mistakes": [
      "Gewicht mit Schwung hochkicken",
      "Po hebt vom Sitz ab"
    ]
  },
  "reverse_nordic": {
    "scene": "lunge_split",
    "setup": "Auf einer weichen Matte knien, Knie hüftbreit, Hüfte komplett gestreckt halten (gerade Linie von Knie bis Schulter).",
    "steps": [
      "Gesäß und Bauch fest anspannen.",
      "Oberkörper und Oberschenkel als gerade Linie langsam so weit nach hinten lehnen, wie es schmerzfrei geht.",
      "Aus den vorderen Oberschenkeln wieder kontrolliert aufrichten."
    ],
    "mistakes": [
      "In der Hüfte abknicken statt gerade zu bleiben",
      "Zu schnell zu weit nach hinten fallen"
    ]
  },
  "single_leg_step_machine": {
    "scene": "lunge_split",
    "setup": "Vor die Stepper-/Glute-Maschine stellen, Griffe stabil halten, einen Fuß mittig auf das Pedal setzen.",
    "steps": [
      "Oberkörper leicht vorbeugen, Becken bleibt gerade (nicht zur Seite kippen).",
      "Pedal kontrolliert über Ferse und Mittelfuß nach unten drücken.",
      "Langsam wieder nach oben führen, bis die Hüfte gut gebeugt ist."
    ],
    "mistakes": [
      "Mit dem Standbein abdrücken",
      "Schwung aus dem unteren Rücken holen"
    ]
  },
  "bulgarian_split_squat": {
    "scene": "lunge_split",
    "setup": "Mit dem Rücken vor eine Bank stellen, einen Fuß hinten ablegen, vorderes Bein einen großen Schritt nach vorn.",
    "steps": [
      "Oberkörper leicht nach vorn neigen, Gewicht auf dem vorderen Fuß halten.",
      "Hinteres Knie kontrolliert Richtung Boden absenken (vorderes Knie läuft sauber über den Fuß).",
      "Über den vorderen Fuß kräftig wieder hochdrücken."
    ],
    "mistakes": [
      "Zu kurzer Abstand zur Bank",
      "Vorderes Knie knickt nach innen"
    ]
  },
  "walking_lunges": {
    "scene": "lunge_split",
    "setup": "Aufrecht stehen, optional je eine Kurzhantel seitlich in den Händen halten.",
    "steps": [
      "Einen kontrollierten großen Schritt nach vorn machen.",
      "Hinteres Knie sanft bis knapp über den Boden absenken, beide Knie ca. 90°.",
      "Über den vorderen Fuß kraftvoll abdrücken und direkt in den nächsten Schritt gehen."
    ],
    "mistakes": [
      "Auf einer schmalen Linie gehen (wackelig – lieber hüftbreit!)",
      "Hinteres Knie hart auf den Boden knallen"
    ]
  },
  "step_ups_db": {
    "scene": "lunge_split",
    "setup": "Vor eine stabile Box/Bank (etwa Kniehöhe) stellen, einen Fuß komplett auf die Box setzen.",
    "steps": [
      "Oberkörper leicht nach vorn über den oberen Fuß verlagern.",
      "Kraftvoll nur aus dem oberen Bein nach oben drücken (unteren Fuß nicht abstoßen).",
      "Langsam und kontrolliert wieder hinabsteigen."
    ],
    "mistakes": [
      "Mit dem unteren Bein hochspringen",
      "Unkontrolliert von der Box fallen lassen"
    ]
  },
  "romanian_deadlift_bb": {
    "scene": "hip_hinge_rdl",
    "setup": "Langhantel hüftbreit im Obergriff halten, aufrecht stehen, Knie ganz leicht gebeugt fixieren.",
    "steps": [
      "Stange ganz eng an den Oberschenkeln lassen, Rücken bleibt durchgehend gerade.",
      "Hüfte weit nach hinten schieben (wie wenn du mit dem Po eine Tür zuschiebst), bis ein deutlicher Zug im Beinbeuger entsteht (ca. unterhalb der Knie).",
      "Gesäß fest anspannen und Hüfte wieder nach vorn in den aufrechten Stand bringen."
    ],
    "mistakes": [
      "Unterer Rücken wird rund",
      "Stange wandert weg von den Beinen oder Knie beugen zu stark"
    ]
  },
  "romanian_deadlift_db": {
    "scene": "hip_hinge_rdl",
    "setup": "Hüftbreit stehen, je eine Kurzhantel eng vor/neben den Oberschenkeln halten, Knie leicht gebeugt.",
    "steps": [
      "Schultern zurückziehen, geraden Rücken fixieren.",
      "Hüfte langsam nach hinten schieben, Hanteln gleiten eng an den Beinen entlang bis unter Kniehöhe.",
      "Aus Gesäß und Beinbeugern kraftvoll wieder aufrichten."
    ],
    "mistakes": [
      "Zu tief gehen auf Kosten eines runden Rückens",
      "Hanteln weit vor dem Körper hängen lassen"
    ]
  },
  "conventional_deadlift": {
    "scene": "hip_hinge_rdl",
    "setup": "Hüftbreit vor die Langhantel treten (Stange über dem Mittelfuß), knapp neben den Schienbeinen greifen, Rücken gerade anspannen.",
    "steps": [
      "Brust anheben, tief in den Bauch atmen und Spannung auf die Stange aufbauen.",
      "Boden mit den Beinen wegdrücken, Stange eng an Schienbeinen und Oberschenkeln hochführen.",
      "Oben aufrecht stehen (kein Überstrecken) und kontrolliert über Hüfte und Knie wieder absetzen."
    ],
    "mistakes": [
      "Mit rundem Rücken anreißen",
      "Hüfte schießt hoch, bevor die Stange abhebt"
    ]
  },
  "trap_bar_deadlift": {
    "scene": "hip_hinge_rdl",
    "setup": "In die Mitte der Trap-Bar stellen, Füße hüftbreit, seitliche Griffe mittig fassen, Rücken gerade.",
    "steps": [
      "Rumpf fest anspannen, Blick schräg nach vorn-unten.",
      "Kraftvoll aus Beinen und Hüfte senkrecht nach oben aufstehen.",
      "Kontrolliert wieder absenken und kurz am Boden ruhen lassen."
    ],
    "mistakes": [
      "Rücken rundet ein",
      "Gewicht unkontrolliert fallen lassen"
    ]
  },
  "hip_thrust_machine": {
    "scene": "hip_thrust",
    "setup": "Untere Schulterblätter an das Polster/die Bank legen, Gurt/Polster über die Hüfte, Füße so weit vorn, dass Schienbeine oben senkrecht stehen.",
    "steps": [
      "Kinn leicht zur Brust ziehen, Blick bleibt nach vorn.",
      "Hüfte kraftvoll nach oben drücken, bis Oberschenkel und Oberkörper eine gerade Linie bilden; Gesäß oben 1 Sek. anspannen.",
      "Kontrolliert wieder absenken."
    ],
    "mistakes": [
      "Ins Hohlkreuz überstrecken",
      "Kopf in den Nacken legen oder Füße zu nah/zu weit weg"
    ]
  },
  "seated_leg_curl": {
    "scene": "leg_curl_seated",
    "setup": "Rücken an die Lehne, Kniegelenk auf Höhe der Drehachse, Oberschenkelpolster fest auf den Beinen fixieren.",
    "steps": [
      "Startposition mit fast gestreckten Beinen (deutliche Dehnung im Beinbeuger).",
      "Fersen kontrolliert nach hinten-unten Richtung Sitz ziehen und kurz halten.",
      "Langsam (2–3 Sek.) wieder in die volle Streckung zurückführen."
    ],
    "mistakes": [
      "Oberschenkelpolster zu locker (Beine heben ab)",
      "Bewegung unten ruckartig abbrechen"
    ]
  },
  "lying_leg_curl": {
    "scene": "leg_curl_lying",
    "setup": "Bäuchlings hinlegen, Knie knapp an der Polsterkante, Fußrolle liegt über den Fersen/Achillessehnen.",
    "steps": [
      "Hüfte während der gesamten Bewegung fest aufs Polster drücken.",
      "Fersen kontrolliert Richtung Gesäß beugen und kurz spannen.",
      "Langsam wieder fast vollständig strecken."
    ],
    "mistakes": [
      "Po hebt beim Beugen ab (Hohlkreuz)",
      "Gewicht mit Schwung hochreißen"
    ]
  },
  "nordic_hamstring": {
    "scene": "leg_curl_lying",
    "setup": "Auf weicher Matte knien, Fersen fest unter einem Polster oder Partner fixieren, Hüfte bleibt gestreckt.",
    "steps": [
      "Bauch und Gesäß anspannen, Oberkörper als gerade Linie halten.",
      "So langsam wie möglich nach vorn Richtung Boden abbremsen, am Ende mit den Händen abfangen.",
      "Mit Hilfe der Hände leicht abdrücken und aus dem Beinbeuger wieder hochziehen."
    ],
    "mistakes": [
      "Hüfte knickt nach hinten weg",
      "Zu schnell fallen lassen ohne Spannung"
    ]
  },
  "back_extension_machine": {
    "scene": "back_extension",
    "setup": "Sitz einstellen, Rückenpolster auf Höhe der Schulterblätter, Füße fest auf die Stütze.",
    "steps": [
      "Oberkörper kontrolliert nach vorn beugen.",
      "Ruhig und ohne Schwung nach hinten aufrichten, bis der Oberkörper gerade ist.",
      "Langsam wieder nach vorn zurückführen."
    ],
    "mistakes": [
      "Ruckartig ins starke Hohlkreuz überstrecken",
      "Zu schnelles Tempo"
    ]
  },
  "hyperextension_45": {
    "scene": "back_extension",
    "setup": "Polster knapp unterhalb der Hüftknochen einstellen, sodass die Hüfte frei beugen kann; Füße stabil fixieren.",
    "steps": [
      "Arme vor der Brust kreuzen, Oberkörper mit geradem Rücken nach unten absenken.",
      "Aus Gesäß und unterem Rücken aufrichten, bis der Körper eine gerade Linie bildet.",
      "Langsam wieder absenken."
    ],
    "mistakes": [
      "Oben weit über die Gerade hinaus ins Hohlkreuz ziehen",
      "Kopf stark in den Nacken legen"
    ]
  },
  "bird_dog_weighted": {
    "scene": "plank",
    "setup": "Vierfüßlerstand auf einer Matte: Hände unter den Schultern, Knie unter den Hüften, Rücken gerade.",
    "steps": [
      "Bauch leicht anspannen, Blick nach unten.",
      "Gleichzeitig rechten Arm nach vorn und linkes Bein nach hinten strecken (2 Sek. halten).",
      "Kontrolliert zurückführen und Seite wechseln."
    ],
    "mistakes": [
      "Bein zu hoch reißen (Hohlkreuz)",
      "Becken zur Seite kippen"
    ]
  },
  "standing_calf_raise": {
    "scene": "calf_standing",
    "setup": "Fußballen sicher auf die Kante stellen, Schultern unter die Polster, Knie bleiben fast gestreckt (nicht eingerastet).",
    "steps": [
      "Fersen langsam so tief wie möglich absenken und 1–2 Sek. in der Dehnung pausieren.",
      "Kräftig und hoch auf die Fußballen drücken, oben kurz anspannen.",
      "Kontrolliert (2–3 Sek.) wieder nach unten."
    ],
    "mistakes": [
      "Unten abfedern ohne Pause (nimmt die Sehne statt der Muskel ab)",
      "Knie stark mitbeugen"
    ]
  },
  "leg_press_calf_raise": {
    "scene": "leg_press",
    "setup": "An der Beinpresse nur die Fußballen auf die untere Kante der Platte setzen, Knie fast gestreckt (minimal gebeugt).",
    "steps": [
      "Sicherung gelöst halten, Fersen langsam Richtung Körper nachgeben lassen (volle Dehnung).",
      "1 Sek. in der Dehnung halten, dann kräftig über die Zehenballen wegdrücken.",
      "Langsam wieder zurückführen."
    ],
    "mistakes": [
      "Zu weit mit den Füßen abrutschen",
      "Knie durchschlagen lassen"
    ]
  },
  "single_leg_calf_raise_bw": {
    "scene": "calf_standing",
    "setup": "Mit einem Fußballen auf einer Stufe stehen, mit einer Hand locker am Geländer/Rack stabilisieren.",
    "steps": [
      "Ferse langsam tief unter Stufenhöhe absenken und 1–2 Sek. dehnen.",
      "Kraftvoll so hoch wie möglich auf den Ballen hochdrücken.",
      "Kontrolliert absenken; nach allen Wdh. Bein wechseln."
    ],
    "mistakes": [
      "Zu schnelles Wippen ohne Dehnung",
      "Mit dem freien Arm hochziehen"
    ]
  },
  "seated_calf_raise": {
    "scene": "calf_seated",
    "setup": "Auf die Maschine setzen, Fußballen auf die Kante, Kniepolster fest auf den unteren Oberschenkeln fixieren.",
    "steps": [
      "Hebel lösen, Fersen langsam tief absenken und 1–2 Sek. in der Dehnung pausieren.",
      "Knie kontrolliert so hoch wie möglich über die Fußballen anheben.",
      "Langsam wieder absenken."
    ],
    "mistakes": [
      "Schnelles Federn am unteren Punkt",
      "Nur halbe Höhe drücken"
    ]
  },
  "seated_db_calf_raise": {
    "scene": "calf_seated",
    "setup": "Auf einer Bank sitzen, Fußballen auf eine Scheibe/Stufe stellen, Kurzhanteln senkrecht auf den Knien ablegen.",
    "steps": [
      "Fersen tief bis zum Boden absenken und 1–2 Sek. dehnen.",
      "Fersen kraftvoll weit nach oben drücken und kurz halten.",
      "Kontrolliert wieder absenken."
    ],
    "mistakes": [
      "Ohne Erhöhung unter den Ballen trainieren (keine Dehnung)",
      "Zu schnelles Wippen"
    ]
  },
  "ab_crunch_machine": {
    "scene": "crunch",
    "setup": "Sitz einstellen, Griffe/Polster an Schultern oder Kopf anlegen, Füße stabil abstellen.",
    "steps": [
      "Ausatmen und die Wirbelsäule bewusst einrollen (Rippen Richtung Becken ziehen).",
      "Kurz in der maximalen Spannung halten.",
      "Langsam wieder nach oben-hinten aufrollen."
    ],
    "mistakes": [
      "Mit geradem Rücken nur aus der Hüfte kippen",
      "An den Griffen mit den Armen ziehen"
    ]
  },
  "cable_crunch": {
    "scene": "crunch",
    "setup": "Vor dem oberen Kabelzug hinknien, Seilenden neben den Schläfen/Ohren fixieren, Hüfte ruhig halten.",
    "steps": [
      "Ausatmen und den Oberkörper nach unten einrollen (Ellbogen Richtung Oberschenkel).",
      "Hüfte bleibt dabei stabil über den Knien stehen.",
      "Langsam wieder kontrolliert aufrichten."
    ],
    "mistakes": [
      "Po nach hinten auf die Fersen setzen statt Bauch einzurollen",
      "Arme nach unten ziehen"
    ]
  },
  "hanging_leg_raise": {
    "scene": "hanging_leg_raise",
    "setup": "Schulterbreit an die Klimmzugstange hängen (oder in Armschlaufen), Körper ruhig ohne Pendeln.",
    "steps": [
      "Ausatmen, Beine (angewinkelt oder gestreckt) nach vorn-oben heben.",
      "Am oberen Punkt das Becken bewusst leicht einrollen (trifft den Bauch statt nur die Hüftbeuger).",
      "Langsam wieder absenken, ohne ins Schwingen zu geraten."
    ],
    "mistakes": [
      "Starkes Hin- und Herschwingen",
      "Becken nicht mit einrollen"
    ]
  },
  "plank": {
    "scene": "plank",
    "setup": "Unterarme schulterbreit unter die Schultern auf eine Matte setzen, Beine gestreckt auf den Zehenspitzen.",
    "steps": [
      "Bauch und Gesäß fest anspannen, Becken minimal nach hinten kippen (kein Hohlkreuz).",
      "Körper als gerade Linie halten und ruhig weiteratmen.",
      "Gedanklich Ellbogen Richtung Zehen ziehen, um die Spannung zu verstärken."
    ],
    "mistakes": [
      "Hüfte hängt durch oder Po steht zu hoch",
      "Luft anhalten"
    ]
  },
  "pallof_press": {
    "scene": "pallof_press",
    "setup": "Kabel auf Brusthöhe einstellen, seitlich zum Turm stehen, Griff mit beiden Händen vor die Brust nehmen.",
    "steps": [
      "Knie leicht gebeugt, Rumpf fest anspannen.",
      "Arme gerade vor der Brust ausstrecken und 1–2 Sek. jeder Drehbewegung widerstehen.",
      "Kontrolliert wieder vor die Brust zurückziehen; nach dem Satz Seite wechseln."
    ],
    "mistakes": [
      "Oberkörper dreht sich zum Kabel hin",
      "Schultern hochziehen"
    ]
  },
  "dead_bug": {
    "scene": "dead_bug",
    "setup": "Rückenlage auf der Matte, Arme senkrecht nach oben, Beine im 90°-Winkel anheben, unteren Rücken flach auf den Boden drücken.",
    "steps": [
      "Ausatmen und langsam rechten Arm nach hinten sowie linkes Bein gestreckt knapp über den Boden absenken.",
      "Unterer Rücken bleibt durchgehend am Boden (kein Spalt!).",
      "Kontrolliert zurück in die Mitte und Seite wechseln."
    ],
    "mistakes": [
      "Unterer Rücken hebt ins Hohlkreuz ab",
      "Zu schnelles Strampeln ohne Rumpfspannung"
    ]
  }
};


const FALLBACK_BY_UI_GROUP = {
  'Brust': {
    scene: 'chest_press_machine',
    primary: ['brust'],
    secondary: ['vordere_schulter', 'trizeps'],
    setup: 'Schulterblätter stabil nach hinten-unten legen, Ellbogen leicht (~45°) abwinkeln.',
    steps: [
      'Kontrolliert in die gedehnte Startposition gehen, Brust stolz halten.',
      'Beim Ausatmen sauber und stabil nach vorn/oben drücken.',
      'Langsam (2–3 Sek.) zurückführen, ohne Schwung zu holen.'
    ],
    mistakes: ['Schultern nach vorn einrollen', 'Ellbogen zu hoch auf 90° abspreizen']
  },
  'Rücken / Lat': {
    scene: 'seated_row',
    primary: ['lat', 'oberer_ruecken'],
    secondary: ['bizeps', 'hintere_schulter'],
    setup: 'Oberkörper stabil und aufrecht ausrichten, Griffe fest umschließen.',
    steps: [
      'Arme in der Startposition voll strecken, um den Rücken zu dehnen.',
      'Bewegung über die Ellbogen nach hinten/unten einleiten und Schulterblätter zusammenführen.',
      'Langsam wieder kontrolliert in die Streckung zurückführen.'
    ],
    mistakes: ['Starkes Zurücklehnen mit Schwung', 'Schultern Richtung Ohren hochziehen']
  },
  'Vordere / Seitl. Schulter': {
    scene: 'shoulder_press',
    primary: ['vordere_schulter', 'seitliche_schulter'],
    secondary: ['trizeps'],
    setup: 'Rumpf fest anspannen, Schultern locker unten lassen, Ellbogen leicht vor dem Körper.',
    steps: [
      'Aus stabiler Haltung kontrolliert nach oben bzw. seitlich heben.',
      'Keinen Schwung aus dem unteren Rücken holen.',
      'Langsam und gleichmäßig wieder absenken.'
    ],
    mistakes: ['Starkes Hohlkreuz', 'Zu schweres Gewicht mit Nacken-Ausweichbewegung']
  },
  'Hintere Schulter': {
    scene: 'reverse_fly',
    primary: ['hintere_schulter'],
    secondary: ['oberer_ruecken'],
    setup: 'Leichtes bis moderates Gewicht wählen, Schultern tief und entspannt halten.',
    steps: [
      'Arme kontrolliert nach außen/hinten führen, ohne Schwung.',
      'Am hinteren Punkt kurz (1 Sek.) anspannen.',
      'Langsam zurück in die Startposition führen.'
    ],
    mistakes: ['Zu viel Gewicht mit Schwung', 'Schultern Richtung Ohren ziehen']
  },
  'Bizeps': {
    scene: 'biceps_curl',
    primary: ['bizeps'],
    secondary: [],
    setup: 'Aufrecht stehen oder sitzen, Ellbogen ruhig seitlich am Oberkörper fixieren.',
    steps: [
      'Gewicht sauber ohne Schwung nach oben beugen.',
      'Oben kurz anspannen, Handgelenke bleiben gerade.',
      'Langsam (2–3 Sek.) wieder fast vollständig strecken.'
    ],
    mistakes: ['Oberkörper nach hinten schwingen', 'Halbe Wiederholungen ohne Streckung']
  },
  'Trizeps': {
    scene: 'triceps_pushdown',
    primary: ['trizeps'],
    secondary: [],
    setup: 'Oberarme ruhig fixieren (am Körper oder über Kopf), Rumpf anspannen.',
    steps: [
      'Unterarme kontrolliert bis in die volle Streckung drücken.',
      'Kurz in der Streckung halten.',
      'Langsam zurück in die tiefe Beugung führen.'
    ],
    mistakes: ['Oberarme und Schultern mitbewegen', 'Gewicht mit dem Oberkörper nach unten drücken']
  },
  'Oberschenkel / Glutes': {
    scene: 'squat',
    primary: ['quadrizeps', 'glutes'],
    secondary: ['beinbeuger'],
    setup: 'Stabiler Stand, Füße flach am Boden/Platte, Rumpf anspannen.',
    steps: [
      'Kontrolliert tief beugen; Knie laufen sauber in Richtung der Fußspitzen.',
      'Unteren Rücken stabil und neutral halten.',
      'Kräftig über den ganzen Fuß wieder nach oben drücken.'
    ],
    mistakes: ['Knie fallen nach innen', 'Fersen heben ab oder Knie oben hart einrasten']
  },
  'Beinbeuger': {
    scene: 'leg_curl_seated',
    primary: ['beinbeuger'],
    secondary: ['glutes'],
    setup: 'Hüfte und Oberkörper stabil fixieren, volle Dehnung im Beinbeuger nutzen.',
    steps: [
      'Kontrolliert aus der hinteren Oberschenkelmuskulatur arbeiten.',
      'Am Punkt maximaler Spannung kurz halten.',
      'Langsam (2–3 Sek.) zurück in die gedehnte Position.'
    ],
    mistakes: ['Hüfte hebt ab oder unterer Rücken rundet ein', 'Gewicht mit Schwung bewegen']
  },
  'Waden': {
    scene: 'calf_standing',
    primary: ['waden'],
    secondary: [],
    setup: 'Fußballen sicher auf einer Kante/Stufe platzieren, Knie stabil halten.',
    steps: [
      'Fersen tief in die volle Dehnung absenken und 1–2 Sek. pausieren.',
      'Kraftvoll hoch auf die Fußballen drücken und kurz halten.',
      'Langsam wieder absenken.'
    ],
    mistakes: ['Unten federnd abprallen statt kurz zu pausieren', 'Zu kleiner Bewegungsweg']
  },
  'Unterer Rücken': {
    scene: 'back_extension',
    primary: ['unterer_ruecken'],
    secondary: ['glutes'],
    setup: 'Hüfte stabil ausrichten, Kopf in Verlängerung der Wirbelsäule halten.',
    steps: [
      'Kontrolliert und ohne Ruck nach vorn/unten beugen.',
      'Ruhig bis in die gerade Körperlinie aufrichten.',
      'Langsam wieder absenken.'
    ],
    mistakes: ['Überstrecken ins starke Hohlkreuz', 'Zu schnelles Arbeiten mit Schwung']
  },
  'Bauch': {
    scene: 'crunch',
    primary: ['bauch'],
    secondary: [],
    setup: 'Rumpf aktiv anspannen, Becken stabil kontrollieren, gleichmäßig atmen.',
    steps: [
      'Beim Ausatmen Bauchmuskeln aktiv einrollen bzw. Spannung halten.',
      'Position kontrolliert stabilisieren, ohne ins Hohlkreuz zu fallen.',
      'Langsam und sauber zurückführen.'
    ],
    mistakes: ['Schwungholen aus Hüfte oder Nacken', 'Luft anhalten']
  }
};

function renderEquipmentItem(item) {
  const type = item[0];
  if (type === 'floor') {
    return `<line x1="${item[1]}" y1="${item[2]}" x2="${item[3]}" y2="${item[2]}" stroke="var(--border)" stroke-width="2.5" stroke-linecap="round"/>`;
  }
  if (type === 'bench') {
    const [, x, y, w] = item;
    return `<rect x="${x}" y="${y}" width="${w}" height="7" rx="3.5" fill="var(--border)"/><line x1="${x + 12}" y1="${y + 7}" x2="${x + 12}" y2="115" stroke="var(--border)" stroke-width="3" stroke-linecap="round"/><line x1="${x + w - 12}" y1="${y + 7}" x2="${x + w - 12}" y2="115" stroke="var(--border)" stroke-width="3" stroke-linecap="round"/>`;
  }
  if (type === 'bench_short') {
    const [, x, y, w] = item;
    return `<rect x="${x}" y="${y}" width="${w}" height="9" rx="4" fill="var(--border)"/><line x1="${x + 8}" y1="${y + 9}" x2="${x + 8}" y2="115" stroke="var(--border)" stroke-width="3" stroke-linecap="round"/><line x1="${x + w - 8}" y1="${y + 9}" x2="${x + w - 8}" y2="115" stroke="var(--border)" stroke-width="3" stroke-linecap="round"/>`;
  }
  if (type === 'incline_bench') {
    const [, x1, y1, x2, y2, x3] = item;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--border)" stroke-width="7" stroke-linecap="round"/><line x1="${x2}" y1="${y2}" x2="${x3}" y2="${y2}" stroke="var(--border)" stroke-width="7" stroke-linecap="round"/><line x1="${x1 + 14}" y1="${y1 + 20}" x2="${x1 + 14}" y2="115" stroke="var(--border)" stroke-width="3" stroke-linecap="round"/><line x1="${x3 - 10}" y1="${y2 + 3}" x2="${x3 - 10}" y2="115" stroke="var(--border)" stroke-width="3" stroke-linecap="round"/>`;
  }
  if (type === 'seat') {
    const [, x, y, w] = item;
    return `<rect x="${x}" y="${y}" width="${w}" height="6" rx="3" fill="var(--border)"/><line x1="${x + w / 2}" y1="${y + 6}" x2="${x + w / 2}" y2="115" stroke="var(--border)" stroke-width="3.5" stroke-linecap="round"/>`;
  }
  if (type === 'backrest') {
    const [, x1, y1, x2, y2] = item;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--border)" stroke-width="6" stroke-linecap="round"/>`;
  }
  if (type === 'pad_back') {
    const [, x, y, w, h] = item;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="var(--border)" opacity="0.45"/>`;
  }
  if (type === 'pad_angled') {
    const [, x1, y1, x2, y2] = item;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--border)" stroke-width="7" stroke-linecap="round"/>`;
  }
  if (type === 'dipbar') {
    const [, x1, y, x2] = item;
    return `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="var(--border)" stroke-width="4" stroke-linecap="round"/><line x1="${x1 + 4}" y1="${y}" x2="${x1 + 4}" y2="115" stroke="var(--border)" stroke-width="3" stroke-linecap="round"/><line x1="${x2 - 4}" y1="${y}" x2="${x2 - 4}" y2="115" stroke="var(--border)" stroke-width="3" stroke-linecap="round"/>`;
  }
  if (type === 'tower') {
    const [, x, y1, y2] = item;
    return `<rect x="${x - 4}" y="${y1}" width="8" height="${y2 - y1}" rx="3" fill="var(--border)" opacity="0.7"/>`;
  }
  if (type === 'cable') {
    const [, x1, y1, x2, y2] = item;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--sky)" stroke-width="2" stroke-dasharray="4 2.5"/>`;
  }
  if (type === 'handle') {
    const [, x1, y1, x2, y2] = item;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--accent)" stroke-width="4.5" stroke-linecap="round"/>`;
  }
  if (type === 'bar') {
    const [, x1, y1, x2, y2] = item;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--muted)" stroke-width="3.5" stroke-linecap="round"/>`;
  }
  if (type === 'plate') {
    const [, cx, cy, r] = item;
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--accent)" opacity="0.88" stroke="var(--surface)" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="2.3" fill="var(--surface)"/>`;
  }
  if (type === 'db') {
    const [, cx, cy] = item;
    return `<rect x="${cx - 7}" y="${cy - 3.5}" width="14" height="7" rx="3" fill="var(--accent)" stroke="var(--surface)" stroke-width="1"/>`;
  }
  if (type === 'roller') {
    const [, cx, cy] = item;
    return `<circle cx="${cx}" cy="${cy}" r="5.5" fill="var(--accent)" opacity="0.9"/>`;
  }
  if (type === 'sled_seat') {
    const [, x1, y1, x2, y2] = item;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--border)" stroke-width="7" stroke-linecap="round"/><line x1="${x2}" y1="${y2}" x2="${x2 + 18}" y2="${y2 - 2}" stroke="var(--border)" stroke-width="6" stroke-linecap="round"/>`;
  }
  if (type === 'sled_plate') {
    const [, x1, y1, x2, y2] = item;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--accent)" stroke-width="6" stroke-linecap="round"/>`;
  }
  if (type === 'hack_rail') {
    const [, x1, y1, x2, y2] = item;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--border)" stroke-width="5" stroke-linecap="round"/>`;
  }
  if (type === 'step_box') {
    const [, x, y, w, h] = item;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="var(--border)"/>`;
  }
  if (type === 'hold_ring') {
    const [, cx, cy] = item;
    return `<circle cx="${cx}" cy="${cy}" r="11" fill="none" stroke="var(--accent)" stroke-width="2" stroke-dasharray="3 2"/><text x="${cx}" y="${cy + 3.5}" text-anchor="middle" font-size="7.5" font-weight="800" fill="var(--accent)">HALTEN</text>`;
  }
  if (type === 'arrow') {
    const [, x1, y1, x2, y2] = item;
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const hl = 7;
    const ax1 = x2 - hl * Math.cos(angle - Math.PI / 6);
    const ay1 = y2 - hl * Math.sin(angle - Math.PI / 6);
    const ax2 = x2 - hl * Math.cos(angle + Math.PI / 6);
    const ay2 = y2 - hl * Math.sin(angle + Math.PI / 6);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round"/><polyline points="${ax1.toFixed(1)},${ay1.toFixed(1)} ${x2},${y2} ${ax2.toFixed(1)},${ay2.toFixed(1)}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return '';
}

function renderPoseGroup(p, offsetX, labelText) {
  const equipBack = [];
  const equipFront = [];
  (p.equip || []).forEach((it) => {
    if (['arrow', 'plate', 'db', 'roller', 'handle', 'hold_ring'].includes(it[0])) equipFront.push(it);
    else equipBack.push(it);
  });

  let figureSvg = '';
  if (p.front) {
    figureSvg = `
      <polygon points="${p.shL[0]},${p.shL[1]} ${p.shR[0]},${p.shR[1]} ${p.hipR[0]},${p.hipR[1]} ${p.hipL[0]},${p.hipL[1]}" fill="var(--text)" opacity="0.88" stroke="var(--text)" stroke-width="4" stroke-linejoin="round"/>
      <line x1="${p.hipL[0]}" y1="${p.hipL[1]}" x2="${p.kneeL[0]}" y2="${p.kneeL[1]}" stroke="var(--text)" stroke-width="8" stroke-linecap="round"/>
      <line x1="${p.kneeL[0]}" y1="${p.kneeL[1]}" x2="${p.footL[0]}" y2="${p.footL[1]}" stroke="var(--text)" stroke-width="7" stroke-linecap="round"/>
      <line x1="${p.hipR[0]}" y1="${p.hipR[1]}" x2="${p.kneeR[0]}" y2="${p.kneeR[1]}" stroke="var(--text)" stroke-width="8" stroke-linecap="round"/>
      <line x1="${p.kneeR[0]}" y1="${p.kneeR[1]}" x2="${p.footR[0]}" y2="${p.footR[1]}" stroke="var(--text)" stroke-width="7" stroke-linecap="round"/>
      <line x1="${p.shL[0]}" y1="${p.shL[1]}" x2="${p.elL[0]}" y2="${p.elL[1]}" stroke="var(--text)" stroke-width="6.5" stroke-linecap="round"/>
      <line x1="${p.elL[0]}" y1="${p.elL[1]}" x2="${p.handL[0]}" y2="${p.handL[1]}" stroke="var(--text)" stroke-width="5.8" stroke-linecap="round"/>
      <line x1="${p.shR[0]}" y1="${p.shR[1]}" x2="${p.elR[0]}" y2="${p.elR[1]}" stroke="var(--text)" stroke-width="6.5" stroke-linecap="round"/>
      <line x1="${p.elR[0]}" y1="${p.elR[1]}" x2="${p.handR[0]}" y2="${p.handR[1]}" stroke="var(--text)" stroke-width="5.8" stroke-linecap="round"/>
      <circle cx="${p.head[0]}" cy="${p.head[1]}" r="9.5" fill="var(--text)"/>
    `;
  } else {
    const leg2 = (p.knee2 && p.foot2)
      ? `<line x1="${p.hip[0]}" y1="${p.hip[1]}" x2="${p.knee2[0]}" y2="${p.knee2[1]}" stroke="var(--muted)" stroke-width="7.5" stroke-linecap="round" opacity="0.65"/>
         <line x1="${p.knee2[0]}" y1="${p.knee2[1]}" x2="${p.foot2[0]}" y2="${p.foot2[1]}" stroke="var(--muted)" stroke-width="6.5" stroke-linecap="round" opacity="0.65"/>`
      : '';
    figureSvg = `
      ${leg2}
      <line x1="${p.sh[0]}" y1="${p.sh[1]}" x2="${p.hip[0]}" y2="${p.hip[1]}" stroke="var(--text)" stroke-width="11" stroke-linecap="round"/>
      <line x1="${p.hip[0]}" y1="${p.hip[1]}" x2="${p.knee[0]}" y2="${p.knee[1]}" stroke="var(--text)" stroke-width="8.5" stroke-linecap="round"/>
      <line x1="${p.knee[0]}" y1="${p.knee[1]}" x2="${p.foot[0]}" y2="${p.foot[1]}" stroke="var(--text)" stroke-width="7" stroke-linecap="round"/>
      <line x1="${p.sh[0]}" y1="${p.sh[1]}" x2="${p.el[0]}" y2="${p.el[1]}" stroke="var(--text)" stroke-width="6.5" stroke-linecap="round"/>
      <line x1="${p.el[0]}" y1="${p.el[1]}" x2="${p.hand[0]}" y2="${p.hand[1]}" stroke="var(--text)" stroke-width="5.8" stroke-linecap="round"/>
      <circle cx="${p.head[0]}" cy="${p.head[1]}" r="9.5" fill="var(--text)"/>
      <circle cx="${p.sh[0]}" cy="${p.sh[1]}" r="2.6" fill="var(--accent)"/>
    `;
  }

  return `
    <g transform="translate(${offsetX}, 0)">
      <rect x="4" y="4" width="152" height="122" rx="12" fill="var(--surface-2)" stroke="var(--border-soft)" stroke-width="1.2"/>
      ${equipBack.map(renderEquipmentItem).join('')}
      ${figureSvg}
      ${equipFront.map(renderEquipmentItem).join('')}
      <text x="80" y="142" text-anchor="middle" font-size="10.5" font-weight="750" fill="var(--muted)">${labelText}</text>
    </g>
  `;
}

/**
 * Erzeugt die 2-Phasen-SVG-Übungsillustration (Start → Bewegung).
 */
export function renderExerciseIllustrationSvg(sceneId) {
  const sc = EXERCISE_SCENES[sceneId] || EXERCISE_SCENES.squat;
  const isHold = sceneId === 'plank';
  return `
    <svg viewBox="0 0 340 150" role="img" aria-label="Übungsillustration Start und Ausführung" style="width:100%;height:auto;display:block;">
      ${renderPoseGroup(sc.p1, 0, isHold ? '1. Position einnehmen' : '1. Startposition')}
      <g transform="translate(162, 56)">
        <circle cx="8" cy="8" r="10" fill="var(--accent-soft)"/>
        <path d="M5 4 L11 8 L5 12" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      ${renderPoseGroup(sc.p2, 180, isHold ? '2. Spannung halten' : '2. Endposition')}
    </svg>
  `;
}

/**
 * Erzeugt eine kompakte anatomische Muskel-Körperkarte (Vorder- & Rückseite)
 * mit hervorgehobenen Primär- (Teal) und Sekundärmuskeln (Sky-Blau).
 */
export function renderMuscleMapSvg(primary = [], secondary = []) {
  const pSet = new Set(primary || []);
  const sSet = new Set(secondary || []);
  const col = (id) => {
    if (pSet.has(id)) return 'var(--accent)';
    if (sSet.has(id)) return 'var(--sky)';
    return 'var(--border)';
  };
  const op = (id) => (pSet.has(id) ? '0.95' : (sSet.has(id) ? '0.78' : '0.32'));

  return `
    <svg viewBox="0 0 220 148" role="img" aria-label="Zielmuskeln Vorder- und Rückseite" style="width:100%;max-width:230px;height:auto;display:block;margin:0 auto;">
      <!-- VORDERSEITE -->
      <g transform="translate(10, 2)">
        <circle cx="44" cy="14" r="9" fill="var(--border)" opacity="0.5"/>
        <!-- Brust -->
        <rect x="29" y="29" width="14" height="14" rx="4" fill="${col('brust')}" opacity="${op('brust')}"/>
        <rect x="45" y="29" width="14" height="14" rx="4" fill="${col('brust')}" opacity="${op('brust')}"/>
        <!-- Vordere / Seitliche Schulter -->
        <circle cx="24" cy="34" r="6" fill="${col('vordere_schulter')}" opacity="${op('vordere_schulter')}"/>
        <circle cx="64" cy="34" r="6" fill="${col('vordere_schulter')}" opacity="${op('vordere_schulter')}"/>
        <ellipse cx="21" cy="33" rx="3.2" ry="5.5" fill="${col('seitliche_schulter')}" opacity="${op('seitliche_schulter')}"/>
        <ellipse cx="67" cy="33" rx="3.2" ry="5.5" fill="${col('seitliche_schulter')}" opacity="${op('seitliche_schulter')}"/>
        <!-- Bizeps -->
        <rect x="17" y="42" width="7.5" height="18" rx="3.5" fill="${col('bizeps')}" opacity="${op('bizeps')}"/>
        <rect x="63.5" y="42" width="7.5" height="18" rx="3.5" fill="${col('bizeps')}" opacity="${op('bizeps')}"/>
        <!-- Unterarme -->
        <rect x="15.5" y="62" width="6" height="16" rx="3" fill="var(--border)" opacity="0.35"/>
        <rect x="66.5" y="62" width="6" height="16" rx="3" fill="var(--border)" opacity="0.35"/>
        <!-- Bauch -->
        <rect x="33" y="45" width="22" height="24" rx="5" fill="${col('bauch')}" opacity="${op('bauch')}"/>
        <!-- Quadrizeps -->
        <rect x="29" y="73" width="13.5" height="31" rx="6" fill="${col('quadrizeps')}" opacity="${op('quadrizeps')}"/>
        <rect x="45.5" y="73" width="13.5" height="31" rx="6" fill="${col('quadrizeps')}" opacity="${op('quadrizeps')}"/>
        <!-- Schienbeine -->
        <rect x="31" y="106" width="9.5" height="24" rx="4.5" fill="var(--border)" opacity="0.35"/>
        <rect x="47.5" y="106" width="9.5" height="24" rx="4.5" fill="var(--border)" opacity="0.35"/>
        <text x="44" y="142" text-anchor="middle" font-size="9.5" font-weight="750" fill="var(--muted)">Vorderseite</text>
      </g>

      <!-- RÜCKSEITE -->
      <g transform="translate(122, 2)">
        <circle cx="44" cy="14" r="9" fill="var(--border)" opacity="0.5"/>
        <!-- Oberer Rücken / Trapez -->
        <polygon points="33,26 55,26 59,41 29,41" fill="${col('oberer_ruecken')}" opacity="${op('oberer_ruecken')}"/>
        <!-- Hintere Schulter -->
        <circle cx="24" cy="34" r="5.5" fill="${col('hintere_schulter')}" opacity="${op('hintere_schulter')}"/>
        <circle cx="64" cy="34" r="5.5" fill="${col('hintere_schulter')}" opacity="${op('hintere_schulter')}"/>
        <!-- Lat -->
        <polygon points="29,42 42,42 39,58 31,56" fill="${col('lat')}" opacity="${op('lat')}"/>
        <polygon points="46,42 59,42 57,56 49,58" fill="${col('lat')}" opacity="${op('lat')}"/>
        <!-- Unterer Rücken -->
        <rect x="36" y="55" width="16" height="14" rx="4" fill="${col('unterer_ruecken')}" opacity="${op('unterer_ruecken')}"/>
        <!-- Trizeps -->
        <rect x="17" y="42" width="7.5" height="18" rx="3.5" fill="${col('trizeps')}" opacity="${op('trizeps')}"/>
        <rect x="63.5" y="42" width="7.5" height="18" rx="3.5" fill="${col('trizeps')}" opacity="${op('trizeps')}"/>
        <!-- Unterarme -->
        <rect x="15.5" y="62" width="6" height="16" rx="3" fill="var(--border)" opacity="0.35"/>
        <rect x="66.5" y="62" width="6" height="16" rx="3" fill="var(--border)" opacity="0.35"/>
        <!-- Glutes -->
        <rect x="29" y="70" width="14" height="15" rx="6" fill="${col('glutes')}" opacity="${op('glutes')}"/>
        <rect x="45" y="70" width="14" height="15" rx="6" fill="${col('glutes')}" opacity="${op('glutes')}"/>
        <!-- Beinbeuger -->
        <rect x="30" y="86" width="12.5" height="20" rx="5.5" fill="${col('beinbeuger')}" opacity="${op('beinbeuger')}"/>
        <rect x="45.5" y="86" width="12.5" height="20" rx="5.5" fill="${col('beinbeuger')}" opacity="${op('beinbeuger')}"/>
        <!-- Waden -->
        <ellipse cx="36" cy="118" rx="5.5" ry="11.5" fill="${col('waden')}" opacity="${op('waden')}"/>
        <ellipse cx="52" cy="118" rx="5.5" ry="11.5" fill="${col('waden')}" opacity="${op('waden')}"/>
        <text x="44" y="142" text-anchor="middle" font-size="9.5" font-weight="750" fill="var(--muted)">Rückseite</text>
      </g>
    </svg>
  `;
}

/**
 * Liefert die komplette, anfängerfreundliche Übungserklärung (inkl. 2-Phasen-Bild & Muskelkarte)
 * für eine DB-Übung oder eine frei eingegebene Übung.
 */
export function getExerciseGuide(itemOrId) {
  let dbEx = null;
  let customName = '';
  let customMuscle = '';
  let customNote = '';

  if (typeof itemOrId === 'string') {
    dbEx = findExerciseById(itemOrId) || matchExerciseByName(itemOrId)?.exercise || null;
    customName = itemOrId;
  } else if (itemOrId && typeof itemOrId === 'object') {
    dbEx = (itemOrId.dbId && findExerciseById(itemOrId.dbId)) || matchExerciseByName(itemOrId.name)?.exercise || null;
    customName = itemOrId.name || '';
    customMuscle = itemOrId.muscle || '';
    customNote = itemOrId.note || '';
  }

  if (dbEx && dbEx.isCustom) {
    const fb = FALLBACK_BY_UI_GROUP[dbEx.uiGroup] || FALLBACK_BY_UI_GROUP['Brust'];
    const tax = SCIENCE_RULES.muscleTaxonomy || {};
    const patLabel = SCIENCE_RULES.movementPatterns?.[dbEx.pattern]?.label || dbEx.uiGroup;
    return {
      isDbMatch: true,
      isCustom: true,
      dbId: dbEx.id,
      name: dbEx.name,
      equipment: dbEx.equipment || '',
      patternLabel: patLabel,
      skillLabel: 'Eigene Übung',
      lengthenedBias: false,
      primary: dbEx.primary || fb.primary,
      secondary: dbEx.secondary || fb.secondary,
      primaryLabels: (dbEx.primary || fb.primary).map((m) => tax[m]?.label || m),
      secondaryLabels: (dbEx.secondary || fb.secondary).map((m) => tax[m]?.label || m),
      cue: dbEx.cue || customNote,
      setup: dbEx.customSetup || dbEx.cue || fb.setup,
      steps: (dbEx.customSteps && dbEx.customSteps.length) ? dbEx.customSteps : fb.steps,
      mistakes: (dbEx.customMistakes && dbEx.customMistakes.length) ? dbEx.customMistakes : fb.mistakes,
      alternatives: [],
      illustrationSvg: renderExerciseIllustrationSvg(fb.scene),
      muscleMapSvg: renderMuscleMapSvg(dbEx.primary || fb.primary, dbEx.secondary || fb.secondary),
      customNote
    };
  }

  if (dbEx && EXERCISE_GUIDES[dbEx.id]) {
    const g = EXERCISE_GUIDES[dbEx.id];
    const tax = SCIENCE_RULES.muscleTaxonomy || {};
    const patLabel = SCIENCE_RULES.movementPatterns?.[dbEx.pattern]?.label || dbEx.uiGroup;
    const skillLabel = dbEx.skill === 1 ? 'Einsteigerfreundlich' : (dbEx.skill === 2 ? 'Mittel' : 'Anspruchsvoll');
    return {
      isDbMatch: true,
      dbId: dbEx.id,
      name: dbEx.name,
      equipment: dbEx.equipment,
      patternLabel: patLabel,
      skillLabel,
      lengthenedBias: Boolean(dbEx.lengthenedBias),
      primary: dbEx.primary,
      secondary: dbEx.secondary,
      primaryLabels: dbEx.primary.map((m) => tax[m]?.label || m),
      secondaryLabels: dbEx.secondary.map((m) => tax[m]?.label || m),
      cue: dbEx.cue || '',
      setup: g.setup,
      steps: g.steps,
      mistakes: g.mistakes,
      alternatives: (dbEx.alternatives || []).map((id) => findExerciseById(id)).filter(Boolean),
      illustrationSvg: renderExerciseIllustrationSvg(g.scene),
      muscleMapSvg: renderMuscleMapSvg(dbEx.primary, dbEx.secondary),
      customNote
    };
  }

  const fb = FALLBACK_BY_UI_GROUP[customMuscle] || FALLBACK_BY_UI_GROUP['Brust'];
  const tax = SCIENCE_RULES.muscleTaxonomy || {};
  return {
    isDbMatch: false,
    dbId: null,
    name: customName || 'Übung',
    equipment: '',
    patternLabel: customMuscle || 'Allgemein',
    skillLabel: '',
    lengthenedBias: false,
    primary: fb.primary,
    secondary: fb.secondary,
    primaryLabels: fb.primary.map((m) => tax[m]?.label || m),
    secondaryLabels: fb.secondary.map((m) => tax[m]?.label || m),
    cue: customNote,
    setup: fb.setup,
    steps: fb.steps,
    mistakes: fb.mistakes,
    alternatives: [],
    illustrationSvg: renderExerciseIllustrationSvg(fb.scene),
    muscleMapSvg: renderMuscleMapSvg(fb.primary, fb.secondary),
    customNote
  };
}
