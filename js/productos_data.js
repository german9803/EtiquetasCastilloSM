const PRODUCTOS_INICIALES = [
  {
    "codigo": 1,
    "nombre": "PIERNA PULPA"
  },
  {
    "codigo": 2,
    "nombre": "PIERNA SIN MURILLO"
  },
  {
    "codigo": 3,
    "nombre": "PIERNA CON HUESO Y PIEL"
  },
  {
    "codigo": 4,
    "nombre": "COSTILOMO ENTERO"
  },
  {
    "codigo": 5,
    "nombre": "COSTILLA ENTERA SIN FALDA"
  },
  {
    "codigo": 6,
    "nombre": "COSTILLA ENTERA  SIN BONDIOLA"
  },
  {
    "codigo": 7,
    "nombre": "CANASTO"
  },
  {
    "codigo": 8,
    "nombre": "CANASTO CON LOMO"
  },
  {
    "codigo": 9,
    "nombre": "BRAZO PULPO"
  },
  {
    "codigo": 10,
    "nombre": "CHULETA DE BRAZO CONGELADA"
  },
  {
    "codigo": 11,
    "nombre": "BARRIGA MEDIA LUNA"
  },
  {
    "codigo": 12,
    "nombre": "PAPADA TRIANGULO"
  },
  {
    "codigo": 13,
    "nombre": "PEZUÑA"
  },
  {
    "codigo": 14,
    "nombre": "ESPINAZO CORIENTE"
  },
  {
    "codigo": 15,
    "nombre": "ESPINAZO ESPECIAL"
  },
  {
    "codigo": 16,
    "nombre": "CHULETA DE LOMO RECORTADA"
  },
  {
    "codigo": 17,
    "nombre": "CHULETA  DE LOMO AHUMADA"
  },
  {
    "codigo": 18,
    "nombre": "CABEZA DE LOMO"
  },
  {
    "codigo": 19,
    "nombre": "FALDA"
  },
  {
    "codigo": 20,
    "nombre": "BARRIGA PAPADA"
  },
  {
    "codigo": 21,
    "nombre": "TOCINO CORRIENTE"
  },
  {
    "codigo": 22,
    "nombre": "TOCINO CARNUDO"
  },
  {
    "codigo": 23,
    "nombre": "DESPALME"
  },
  {
    "codigo": 24,
    "nombre": "EMPELLA"
  },
  {
    "codigo": 25,
    "nombre": "CABEZA"
  },
  {
    "codigo": 26,
    "nombre": "CODOS"
  },
  {
    "codigo": 27,
    "nombre": "OSOBUCOS"
  },
  {
    "codigo": 28,
    "nombre": "PIERNA CON HUESO SIN PIEL"
  },
  {
    "codigo": 29,
    "nombre": "CUERO CON CABEZA"
  },
  {
    "codigo": 30,
    "nombre": "LOMO ALMENDRA"
  },
  {
    "codigo": 31,
    "nombre": "MOTA CHORIZO 460G X10 UND"
  },
  {
    "codigo": 32,
    "nombre": "PANCETA"
  },
  {
    "codigo": 33,
    "nombre": "COSTILLA AHUMADA"
  },
  {
    "codigo": 34,
    "nombre": "MOTA CHORIZO 230G X5 UND"
  },
  {
    "codigo": 35,
    "nombre": "COSTILLA SPARRY CON FALDA"
  },
  {
    "codigo": 36,
    "nombre": "MOTA DE CERDO"
  },
  {
    "codigo": 37,
    "nombre": "CHULETA DE BRAZO CON PIEL CONGELADA"
  },
  {
    "codigo": 38,
    "nombre": "MOTA CHORIZO 460 G X5 UN"
  },
  {
    "codigo": 39,
    "nombre": "HUESO DE CADERA CARNUDO"
  },
  {
    "codigo": 40,
    "nombre": "CUERO COJIN"
  },
  {
    "codigo": 41,
    "nombre": "MADEJA SALADA"
  },
  {
    "codigo": 42,
    "nombre": "CHORIZOS TRADICIONAL"
  },
  {
    "codigo": 43,
    "nombre": "BRAZO CON PIEL Y HUESO"
  },
  {
    "codigo": 44,
    "nombre": "CHULETA DE BRAZO  TAJADA"
  },
  {
    "codigo": 45,
    "nombre": "CANAL"
  },
  {
    "codigo": 46,
    "nombre": "CHULETA DE BRAZO  PORCIONADA"
  },
  {
    "codigo": 47,
    "nombre": "CANASTO CON FALDA"
  },
  {
    "codigo": 48,
    "nombre": "CHULETA DE LOMO  AHUMADA TAJADA"
  },
  {
    "codigo": 49,
    "nombre": "SOLOMITO"
  },
  {
    "codigo": 50,
    "nombre": "MOTA CHORIZO COCTEL X 22"
  },
  {
    "codigo": 51,
    "nombre": "PIERNA PORCIONADA"
  },
  {
    "codigo": 52,
    "nombre": "ESPINAZO TALLADO"
  },
  {
    "codigo": 53,
    "nombre": "LOMO TAJADO"
  },
  {
    "codigo": 54,
    "nombre": "PLANCHA ESPECIAL"
  },
  {
    "codigo": 55,
    "nombre": "SANGRADOS"
  },
  {
    "codigo": 56,
    "nombre": "HUESO POROSO"
  },
  {
    "codigo": 57,
    "nombre": "COSTILLA SAN LUIS"
  },
  {
    "codigo": 58,
    "nombre": "COSTILLA SPARRY"
  },
  {
    "codigo": 59,
    "nombre": "PLANCHA"
  },
  {
    "codigo": 60,
    "nombre": "SALCHICON"
  },
  {
    "codigo": 61,
    "nombre": "CANASTO EN TIRAS SELECCIONADO"
  },
  {
    "codigo": 62,
    "nombre": "CHULETA DE PIERNA PORCIONADA"
  },
  {
    "codigo": 63,
    "nombre": "DESPALME ESPECIAL"
  },
  {
    "codigo": 64,
    "nombre": "HUESO DE COLAS Y COGOTES"
  },
  {
    "codigo": 65,
    "nombre": "PANCETA ESPECIAL"
  },
  {
    "codigo": 66,
    "nombre": "MOTA MORCILLA TIPICA 450g"
  },
  {
    "codigo": 67,
    "nombre": "FUSAGAGASUGA CARNE DE CERDO DESPOSTADA"
  },
  {
    "codigo": 68,
    "nombre": "MILANESA DE  BRAZO"
  },
  {
    "codigo": 69,
    "nombre": "MILANESA  DE PIERNA"
  },
  {
    "codigo": 70,
    "nombre": "CANASTO CORTE ESPECIAL"
  },
  {
    "codigo": 71,
    "nombre": "PIEL DE CERDO"
  },
  {
    "codigo": 72,
    "nombre": "PUNTAS DE BARRIGA"
  },
  {
    "codigo": 73,
    "nombre": "BOFE"
  },
  {
    "codigo": 74,
    "nombre": "SANGRE DE CERDO"
  },
  {
    "codigo": 75,
    "nombre": "PAPADA SIN PIEL"
  },
  {
    "codigo": 76,
    "nombre": "BONDIOLA SIN COLA"
  },
  {
    "codigo": 77,
    "nombre": "PAPADA SIN MOLLEJAS ESPECIAL"
  },
  {
    "codigo": 78,
    "nombre": "COSTILLA DE PROMOCION"
  },
  {
    "codigo": 79,
    "nombre": "COSTILLA ENTERA CON PIEL"
  },
  {
    "codigo": 80,
    "nombre": "LONGANIZA"
  },
  {
    "codigo": 81,
    "nombre": "OREJAS DE CERDO"
  },
  {
    "codigo": 82,
    "nombre": "MILANESA DE PROMOCION"
  },
  {
    "codigo": 83,
    "nombre": "TOCINO  CARNUDO ESPECIAL"
  },
  {
    "codigo": 84,
    "nombre": "BARRIGA PAPADA ESPECIAL"
  },
  {
    "codigo": 85,
    "nombre": "CARETAS DE CERDO"
  },
  {
    "codigo": 86,
    "nombre": "COSTILLA AHUMADA * 500GR"
  },
  {
    "codigo": 87,
    "nombre": "JAMON * 430 GR"
  },
  {
    "codigo": 88,
    "nombre": "TOCINETA AHUMADA * 250GR"
  },
  {
    "codigo": 89,
    "nombre": "TOCINETA AHUMADA * 500GR"
  },
  {
    "codigo": 90,
    "nombre": "VICERA COMPLETA"
  },
  {
    "codigo": 91,
    "nombre": "ASADURA"
  },
  {
    "codigo": 92,
    "nombre": "BUCHE"
  },
  {
    "codigo": 93,
    "nombre": "DELGADOS"
  },
  {
    "codigo": 94,
    "nombre": "BOLAS DE BRAZO"
  },
  {
    "codigo": 95,
    "nombre": "BRAZO SIN MURILLO"
  },
  {
    "codigo": 96,
    "nombre": "LOMO PORCIONADO"
  },
  {
    "codigo": 97,
    "nombre": "COSTIPIEL SIN DORSAL DE LOMO"
  },
  {
    "codigo": 98,
    "nombre": "JAMON * 230 GR"
  },
  {
    "codigo": 99,
    "nombre": "JAMON * 120 GR"
  },
  {
    "codigo": 100,
    "nombre": "MOTA DE CABEZA"
  },
  {
    "codigo": 101,
    "nombre": "PUNTAS DE BARRIGA CON DORSAL"
  },
  {
    "codigo": 102,
    "nombre": "SERVICIO"
  },
  {
    "codigo": 103,
    "nombre": "VERIJAS"
  },
  {
    "codigo": 104,
    "nombre": "CHORIZO PICANTICO X 350 GR X 10 UN"
  },
  {
    "codigo": 105,
    "nombre": "CERDO EN PIE"
  },
  {
    "codigo": 106,
    "nombre": "GUIA DE SACRIFICIO"
  },
  {
    "codigo": 107,
    "nombre": "CHULETA DE PIERNA ENTERA"
  },
  {
    "codigo": 108,
    "nombre": "SERVICIO DE TRANSPORTE LECHONES"
  },
  {
    "codigo": 109,
    "nombre": "COLAS ESPECIALES"
  },
  {
    "codigo": 110,
    "nombre": "CHULETA DE LOMO GORDA"
  },
  {
    "codigo": 111,
    "nombre": "MAQUILA"
  },
  {
    "codigo": 112,
    "nombre": "LECHON"
  },
  {
    "codigo": 113,
    "nombre": "CONCENTRADO"
  },
  {
    "codigo": 114,
    "nombre": "MEDICAMENTOS"
  },
  {
    "codigo": 115,
    "nombre": "CENTRO DE PIERNA"
  },
  {
    "codigo": 116,
    "nombre": "GOULASH DE CERDO"
  },
  {
    "codigo": 117,
    "nombre": "DESPOSTE"
  },
  {
    "codigo": 118,
    "nombre": "SERVICIO DE TRASPORTE GORDOS"
  },
  {
    "codigo": 119,
    "nombre": "CORONA"
  },
  {
    "codigo": 120,
    "nombre": "PLANCHA SIN PIEL"
  },
  {
    "codigo": 121,
    "nombre": "MATAMBRE"
  },
  {
    "codigo": 122,
    "nombre": "TOMAHAWK"
  },
  {
    "codigo": 124,
    "nombre": "CARNE MOLIDA ESPECIAL"
  }
];
