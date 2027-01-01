'use strict';

// Trivia del día: cinco preguntas de historia, las mismas para todos en cada fecha y con un solo intento.
// Vive en profile.trivia: { key: fecha, picks: opciones elegidas }. Con cuatro aciertos se gana un sobre.
// Cada pregunta: [texto, respuesta correcta, tres incorrectas, explicación, carta que aparece al responder].
const TRIVIA = [
  ['¿Dónde enarboló Belgrano la bandera por primera vez?', 'Rosario', ['Tucumán', 'Buenos Aires', 'Salta'], 'Fue el 27 de febrero de 1812, junto a las baterías que defendían el Paraná.', 'bandera'],
  ['Según la tradición, ¿quién cosió la primera bandera en Rosario?', 'Catalina Echevarría', ['Remedios de Escalada', 'Mariquita Sánchez', 'Juana Azurduy'], 'Era vecina de Rosario y la cosió a pedido de Belgrano.', 'echevarria'],
  ['¿Qué día se declaró la Independencia?', '9 de julio de 1816', ['25 de mayo de 1810', '20 de junio de 1820', '3 de febrero de 1813'], 'La declaró el Congreso reunido en Tucumán.', 'congreso'],
  ['¿Quién presidía el Congreso el día que se declaró la Independencia?', 'Narciso Laprida', ['Juan José Paso', 'Manuel Belgrano', 'Juan Martín de Pueyrredón'], 'Laprida era diputado por San Juan. Paso era uno de los secretarios.', 'laprida'],
  ['¿En qué ciudad se declaró la Independencia?', 'San Miguel de Tucumán', ['Buenos Aires', 'Córdoba', 'Santa Fe'], 'El Congreso se reunió en la casa de la familia Bazán.', 'tucuman'],
  ['¿Qué cuerpo tuvo su bautismo de fuego en San Lorenzo?', 'Los Granaderos a Caballo', ['Los Patricios', 'Los Infernales', 'Los Blandengues'], 'El combate fue el 3 de febrero de 1813, frente al convento de San Carlos.', 'sanlorenzo'],
  ['¿Qué soldado murió en San Lorenzo después de ayudar a San Martín?', 'Juan Bautista Cabral', ['Falucho', 'Mariano Necochea', 'Juan Lavalle'], 'San Martín había quedado atrapado bajo su caballo.', 'cabral'],
  ['¿Dónde se preparó el Ejército de los Andes?', 'En El Plumerillo, Mendoza', ['En Yapeyú, Corrientes', 'En San Lorenzo, Santa Fe', 'En Yatasto, Salta'], 'El campamento quedaba cerca de la ciudad de Mendoza.', 'mendoza'],
  ['¿En qué año cruzó los Andes el ejército de San Martín?', '1817', ['1810', '1813', '1824'], 'Salió de Mendoza en enero y en febrero ya peleaba en Chile.', 'cruce'],
  ['¿Qué batalla se ganó en Chile pocos días después del cruce de los Andes?', 'Chacabuco', ['Maipú', 'Junín', 'San Lorenzo'], 'Fue el 12 de febrero de 1817. Maipú llegó al año siguiente.', 'sanmartin'],
  ['¿Qué victoria de abril de 1818 aseguró la independencia de Chile?', 'Maipú', ['Chacabuco', 'Ayacucho', 'Cepeda'], 'San Martín venció ese día al ejército de Mariano Osorio.', 'sanmartin'],
  ['¿Dónde nació José de San Martín?', 'Yapeyú', ['Rosario', 'Mendoza', 'Buenos Aires'], 'Nació en 1778. Yapeyú está hoy en la provincia de Corrientes.', 'sanmartin'],
  ['¿En qué ciudad murió San Martín?', 'Boulogne-sur-Mer', ['Londres', 'Lima', 'Bruselas'], 'Murió en Francia el 17 de agosto de 1850.', 'sanmartin'],
  ['¿Quién condujo por Uspallata una de las columnas del cruce?', 'Juan Gregorio de Las Heras', ['Manuel Belgrano', 'Juan Lavalle', 'Martín Miguel de Güemes'], 'San Martín cruzó con la otra columna principal por el paso de Los Patos.', 'lasheras'],
  ['¿Qué fraile dirigió los talleres del Ejército de los Andes?', 'Luis Beltrán', ['Justo Santa María de Oro', 'Cayetano Rodríguez', 'Francisco de Paula Castañeda'], 'En la maestranza de Mendoza se hacían cañones, balas y herraduras.', 'fragua'],
  ['¿Dónde compró San Martín su sable corvo?', 'En Londres', ['En Madrid', 'En París', 'En Lima'], 'Lo compró en 1811, antes de viajar a Buenos Aires.', 'sablecorvo'],
  ['¿Quién ordenó el Éxodo Jujeño?', 'Manuel Belgrano', ['Martín Miguel de Güemes', 'José de San Martín', 'Juan José Castelli'], 'En agosto de 1812 el pueblo se retiró hacia Tucumán sin dejar nada útil.', 'exodo'],
  ['¿En qué año fue el Éxodo Jujeño?', '1812', ['1806', '1816', '1820'], 'Empezó el 23 de agosto. Un mes después se ganó la batalla de Tucumán.', 'jujuy'],
  ['¿Qué batalla ganó Belgrano en septiembre de 1812?', 'Tucumán', ['Vilcapugio', 'Ayohuma', 'San Lorenzo'], 'Frenó el avance realista desde el norte. En Vilcapugio y Ayohuma, en cambio, perdió.', 'belgrano'],
  ['¿A qué jefe realista venció Belgrano en Tucumán y en Salta?', 'Pío Tristán', ['Joaquín de la Pezuela', 'José de la Serna', 'Rafael Maroto'], 'Después de Salta, los vencidos juraron no volver a tomar las armas.', 'juramento'],
  ['¿A qué destinó Belgrano el premio que recibió por sus victorias?', 'A fundar escuelas', ['A comprar barcos', 'A levantar un teatro', 'A imprimir un diario'], 'Lo donó para cuatro escuelas, en Tarija, Jujuy, Tucumán y Santiago del Estero.', 'belgrano'],
  ['Antes de ser militar, ¿qué había estudiado Belgrano?', 'Leyes', ['Medicina', 'Arquitectura', 'Teología'], 'Estudió en España y volvió para ser secretario del Consulado de Buenos Aires.', 'belgrano'],
  ['¿Qué provincia gobernó Martín Miguel de Güemes?', 'Salta', ['Mendoza', 'Córdoba', 'Corrientes'], 'La gobernó desde 1815 hasta su muerte, en 1821.', 'guemes'],
  ['¿Cómo se llamaba la hermana de Güemes que organizó redes de información?', 'Macacha', ['Mariquita', 'Manuelita', 'Encarnación'], 'María Magdalena Güemes también fue consejera política de su hermano.', 'macacha'],
  ['¿Cómo se conoce la resistencia de Güemes en el norte?', 'La guerra gaucha', ['La guerra Grande', 'La marcha de Cuyo', 'La liga del Litoral'], 'Las partidas atacaban por sorpresa y se dispersaban en el monte. Leopoldo Lugones tituló así un libro.', 'salta'],
  ['¿En qué región peleó Juana Azurduy?', 'En el Alto Perú', ['En la Banda Oriental', 'En la Patagonia', 'En Cuyo'], 'Peleó junto a su esposo, Manuel Ascencio Padilla.', 'azurduy'],
  ['¿Qué país ocupa hoy la mayor parte del Alto Perú?', 'Bolivia', ['Chile', 'Paraguay', 'Ecuador'], 'Bolivia se declaró independiente en 1825.', 'arenales'],
  ['¿Dónde nació Guillermo Brown?', 'En Irlanda', ['En Francia', 'En Portugal', 'En Dinamarca'], 'Nació en Foxford, en 1777.', 'brown'],
  ['¿Qué isla tomó la escuadra de Brown en marzo de 1814?', 'Martín García', ['Isla de los Estados', 'Isla Grande de Tierra del Fuego', 'Isla de Lobos'], 'La isla domina la entrada a los ríos Uruguay y Paraná.', 'martingarcia'],
  ['¿Con qué barco dio Bouchard la vuelta al mundo?', 'La Argentina', ['La Hércules', 'La Sarandí', 'La Santa María'], 'El viaje empezó en 1817 y terminó en 1819.', 'bouchard'],
  ['¿Qué costa atacó Hipólito Bouchard en 1818?', 'La de California', ['La de Irlanda', 'La de Brasil', 'La de Terranova'], 'Tomó Monterrey, que entonces pertenecía a España.', 'corso'],
  ['¿Quién presidió la Primera Junta?', 'Cornelio Saavedra', ['Mariano Moreno', 'Manuel Belgrano', 'Bernardino Rivadavia'], 'Era el jefe del Regimiento de Patricios.', 'saavedra'],
  ['¿Quiénes fueron los secretarios de la Primera Junta?', 'Moreno y Paso', ['Saavedra y Castelli', 'Belgrano y Alberti', 'Larrea y Matheu'], 'Mariano Moreno y Juan José Paso. Los otros eran el presidente y los vocales.', 'paso'],
  ['¿Qué periódico fundó Mariano Moreno en 1810?', 'La Gazeta de Buenos Ayres', ['La Nación', 'La Aljaba', 'El Comercio del Plata'], 'Salió el 7 de junio de 1810, y por eso ese día se festeja el Día del Periodista.', 'moreno'],
  ['¿Dónde murió Mariano Moreno?', 'En alta mar', ['En una batalla', 'En la cárcel', 'En Montevideo'], 'Murió en marzo de 1811, en viaje hacia Londres.', 'moreno'],
  ['¿Qué se formó en Buenos Aires el 25 de mayo de 1810?', 'La Primera Junta', ['El Primer Triunvirato', 'El Directorio', 'El Congreso de Tucumán'], 'Reemplazó al virrey. El Triunvirato llegó en 1811 y el Directorio, en 1814.', 'revolucion'],
  ['¿Qué virrey perdió su cargo en mayo de 1810?', 'Cisneros', ['Sobremonte', 'Vértiz', 'Cevallos'], 'Baltasar Hidalgo de Cisneros gobernaba desde 1809.', 'revolucion'],
  ['¿Quién encabezó la Reconquista de Buenos Aires en 1806?', 'Santiago de Liniers', ['Rafael de Sobremonte', 'William Beresford', 'Cornelio Saavedra'], 'Cruzó el río desde Colonia. Beresford era el jefe británico que se rindió.', 'pedraza'],
  ['¿Quiénes invadieron Buenos Aires en 1806 y 1807?', 'Los británicos', ['Los franceses', 'Los portugueses', 'Los holandeses'], 'Tomaron la ciudad en 1806, pero la perdieron ese mismo año. En 1807 no pudieron volver a ocuparla.', 'azoteas'],
  ['En julio de 1807, ¿desde dónde defendieron los vecinos sus casas de Buenos Aires?', 'Desde las azoteas', ['Desde los barcos', 'Desde las islas', 'Desde las barrancas de Obligado'], 'Los británicos avanzaron por las calles y les tiraban desde los techos.', 'azoteas'],
  ['¿A quién llamaron la Tucumanesa?', 'A Manuela Pedraza', ['A Martina Céspedes', 'A Macacha Güemes', 'A Juana Moro'], 'Peleó en la Reconquista de 1806 y recibió grado y sueldo militar.', 'pedraza'],
  ['Según la tradición, ¿cuántos soldados ingleses capturó Martina Céspedes?', 'Doce', ['Dos', 'Cuarenta', 'Cien'], 'Los fue encerrando en su pulpería de San Telmo con la ayuda de sus hijas.', 'cespedes'],
  ['¿A qué mujer del Ejército del Norte llamaron Madre de la Patria?', 'María Remedios del Valle', ['Remedios de Escalada', 'Encarnación Ezcurra', 'Mariquita Sánchez'], 'El 8 de noviembre, Día de los Afroargentinos, recuerda su muerte.', 'remedios'],
  ['¿Quién escribió la letra del Himno Nacional?', 'Vicente López y Planes', ['Esteban Echeverría', 'Blas Parera', 'Juan Cruz Varela'], 'La Asamblea la aprobó el 11 de mayo de 1813.', 'lopezyplanes'],
  ['¿Quién compuso la música del Himno Nacional?', 'Blas Parera', ['Vicente López y Planes', 'Amancio Alcorta', 'Juan Bautista Alberdi'], 'Parera nació en España. López y Planes escribió la letra.', 'himno'],
  ['Según la tradición, ¿en casa de quién se cantó el Himno por primera vez?', 'De Mariquita Sánchez', ['De Juana Manso', 'De Eduarda Mansilla', 'De Encarnación Ezcurra'], 'En su salón de Buenos Aires se reunían músicos, escritores y políticos.', 'mariquita'],
  ['¿Qué dispuso la Asamblea del Año XIII?', 'La libertad de vientres', ['La Independencia', 'El voto secreto', 'La creación de la bandera'], 'También eliminó los títulos de nobleza y los instrumentos de tortura.', 'asamblea'],
  ['¿Qué significaba la «libertad de vientres»?', 'Nacían libres los hijos de esclavizadas', ['Nadie pagaba impuestos al nacer', 'Las mujeres podían votar', 'Se abolía por completo la esclavitud'], 'La esclavitud recién se abolió en casi todo el país con la Constitución de 1853.', 'asamblea'],
  ['¿Quién presidió la Asamblea del Año XIII en sus comienzos?', 'Carlos María de Alvear', ['Bernardo de Monteagudo', 'Manuel Belgrano', 'José Artigas'], 'Alvear había llegado en 1812 en el mismo barco que San Martín.', 'alvear'],
  ['¿Quién dictó el Reglamento de Tierras de 1815?', 'José Artigas', ['Juan Manuel de Rosas', 'Bernardino Rivadavia', 'Justo José de Urquiza'], 'Mandaba repartir tierras y que «los más infelices» fueran «los más privilegiados».', 'reglamento'],
  ['¿De qué pueblo originario era Andresito Guacurarí?', 'Guaraní', ['Mapuche', 'Huarpe', 'Tehuelche'], 'Gobernó las Misiones y Artigas lo adoptó como hijo.', 'andresito'],
  ['¿Qué batalla de febrero de 1820 terminó con el Directorio?', 'Cepeda', ['Caseros', 'Pavón', 'Ituzaingó'], 'Desde entonces, cada provincia se gobernó por su cuenta.', 'cepeda'],
  ['¿Quiénes vencieron en Cepeda en 1820?', 'Ramírez y López', ['Rosas y Quiroga', 'Paz y Lavalle', 'Belgrano y Güemes'], 'Francisco Ramírez, de Entre Ríos, y Estanislao López, de Santa Fe.', 'ramirez'],
  ['¿Qué república fundó Francisco Ramírez en 1820?', 'La República de Entre Ríos', ['La República de Cuyo', 'La República del Plata', 'La República de Misiones'], 'Reunió a Entre Ríos, Corrientes y Misiones, y duró hasta 1821.', 'entrerios'],
  ['¿Qué provincia gobernó Estanislao López durante veinte años?', 'Santa Fe', ['San Luis', 'La Rioja', 'Jujuy'], 'Desde 1818 hasta que murió, en 1838.', 'lopez'],
  ['¿A quién llamaban el Tigre de los Llanos?', 'A Facundo Quiroga', ['A Felipe Varela', 'A Juan Felipe Ibarra', 'A Juan Bautista Bustos'], 'Los Llanos son una región de La Rioja.', 'quiroga'],
  ['¿Dónde mataron a Facundo Quiroga?', 'En Barranca Yaco', ['En Navarro', 'En Metán', 'En Olta'], 'Lo emboscaron el 16 de febrero de 1835, cuando viajaba en galera por Córdoba.', 'quiroga'],
  ['¿Quién venció a Quiroga en La Tablada?', 'José María Paz', ['Juan Lavalle', 'Justo José de Urquiza', 'Lucio N. Mansilla'], 'Fue en Córdoba, en junio de 1829. Volvió a vencerlo en Oncativo, en 1830.', 'latablada'],
  ['¿Con qué derribaron el caballo del general Paz para capturarlo en 1831?', 'Con boleadoras', ['Con un lazo', 'Con una red', 'Con un cañonazo'], 'Estuvo preso ocho años, y en ese tiempo empezó a escribir sus Memorias.', 'paz'],
  ['¿Quién ordenó fusilar a Manuel Dorrego?', 'Juan Lavalle', ['Juan Manuel de Rosas', 'Facundo Quiroga', 'Bernardino Rivadavia'], 'Lo fusilaron el 13 de diciembre de 1828, sin juicio.', 'dorrego'],
  ['¿Dónde fusilaron a Manuel Dorrego?', 'En Navarro', ['En Barranca Yaco', 'En Luján', 'En Palermo'], 'Era el gobernador de Buenos Aires y lo habían derrocado días antes.', 'dorrego'],
  ['¿Quién fue el primero en llevar el título de presidente, en 1826?', 'Bernardino Rivadavia', ['Justo José de Urquiza', 'Bartolomé Mitre', 'Cornelio Saavedra'], 'Renunció en 1827. Urquiza fue el primero con la Constitución de 1853.', 'rivadavia'],
  ['¿Qué universidad se fundó en 1821?', 'La de Buenos Aires', ['La de Córdoba', 'La de La Plata', 'La de Cuyo'], 'La de Córdoba es dos siglos más antigua.', 'rodriguez'],
  ['¿Contra quién se peleó la batalla de Ituzaingó?', 'El Imperio del Brasil', ['El Reino de España', 'El Reino Unido', 'El Imperio francés'], 'Fue el 20 de febrero de 1827, en la guerra por la Banda Oriental.', 'alvear'],
  ['¿Quién comandaba el ejército en Ituzaingó?', 'Carlos María de Alvear', ['José María Paz', 'Juan Manuel de Rosas', 'Manuel Dorrego'], 'Paz y Lavalle también pelearon, a sus órdenes.', 'alvear'],
  ['¿Quién ganó el combate naval de Juncal, en 1827?', 'Guillermo Brown', ['Hipólito Bouchard', 'François Tréhouart', 'José Garibaldi'], 'La escuadra de Brown capturó o destruyó casi todos los barcos rivales.', 'brown'],
  ['¿Qué escuadra fue rechazada en Carmen de Patagones en 1827?', 'La del Brasil', ['La francesa', 'La británica', 'La española'], 'La defendieron marinos, vecinos, gauchos y soldados afrodescendientes.', 'patagones'],
  ['¿Qué feriado recuerda la Vuelta de Obligado?', 'El Día de la Soberanía Nacional', ['El Día de la Independencia', 'El Día de la Bandera', 'El Día de la Revolución'], 'El combate fue el 20 de noviembre de 1845.', 'obligado'],
  ['¿Qué flota avanzó por el Paraná en la Vuelta de Obligado?', 'La anglo-francesa', ['La brasileña', 'La española', 'La portuguesa'], 'Gran Bretaña y Francia querían comerciar libremente por los ríos.', 'obligado'],
  ['¿Quién comandó la defensa en la Vuelta de Obligado?', 'Lucio N. Mansilla', ['Guillermo Brown', 'José María Paz', 'Juan Lavalle'], 'Resultó herido durante el combate.', 'mansilla'],
  ['¿Con qué cerraron el Paraná en la Vuelta de Obligado?', 'Con cadenas sobre barcos', ['Con un puente de piedra', 'Con troncos y redes', 'Con un muro de tierra'], 'Las cadenas iban de orilla a orilla, apoyadas en una fila de embarcaciones.', 'cadenas'],
  ['¿En qué país murió Juan Manuel de Rosas?', 'En Inglaterra', ['En Francia', 'En Uruguay', 'En Paraguay'], 'Vivió exiliado cerca de Southampton desde 1852 hasta 1877.', 'rosas'],
  ['¿De quién era hija Manuelita?', 'De Rosas', ['De Urquiza', 'De Mitre', 'De Sarmiento'], 'Recibía a diplomáticos y a quienes pedían clemencia ante su padre.', 'manuelita'],
  ['¿Quién venció a Rosas en Caseros?', 'Justo José de Urquiza', ['Bartolomé Mitre', 'José María Paz', 'Juan Lavalle'], 'Urquiza era gobernador de Entre Ríos y comandó el Ejército Grande.', 'urquiza'],
  ['¿En qué año fue la batalla de Caseros?', '1852', ['1820', '1829', '1874'], 'Fue el 3 de febrero. Rosas dejó el gobierno ese mismo día.', 'urquiza'],
  ['¿En qué ciudad se sancionó la Constitución de 1853?', 'Santa Fe', ['Buenos Aires', 'Tucumán', 'Mendoza'], 'Buenos Aires no había mandado diputados.', 'constitucion'],
  ['¿Qué libro de Alberdi inspiró la Constitución de 1853?', 'Bases', ['Facundo', 'El matadero', 'Martín Fierro'], 'Lo publicó en Chile, en 1852.', 'alberdi'],
  ['¿Quién fue el vicepresidente de Urquiza?', 'Salvador María del Carril', ['Marcos Paz', 'Adolfo Alsina', 'Juan Bautista Alberdi'], 'Había sido gobernador de San Juan, donde impulsó la Carta de Mayo.', 'delcarril'],
  ['¿Quién escribió «Facundo»?', 'Domingo F. Sarmiento', ['José Hernández', 'Esteban Echeverría', 'Bartolomé Mitre'], 'Lo publicó en Chile en 1845, mientras estaba exiliado.', 'sarmiento'],
  ['¿En qué provincia nació Sarmiento?', 'San Juan', ['Buenos Aires', 'Mendoza', 'Córdoba'], 'Nació en 1811 y también la gobernó.', 'sanjuan'],
  ['¿Con qué sostuvo su casa Paula Albarracín, la madre de Sarmiento?', 'Con el telar', ['Con una pulpería', 'Con una imprenta', 'Con una botica'], 'Sarmiento lo cuenta en Recuerdos de provincia.', 'paula'],
  ['¿Quién escribió «El matadero»?', 'Esteban Echeverría', ['José Mármol', 'Juan Cruz Varela', 'Lucio V. Mansilla'], 'Se publicó en 1871, veinte años después de su muerte.', 'esteban'],
  ['¿Quién fundó el diario La Nación?', 'Bartolomé Mitre', ['Domingo F. Sarmiento', 'Mariano Moreno', 'Florencio Varela'], 'Salió por primera vez el 4 de enero de 1870.', 'mitre'],
  ['¿Quién fue presidente entre 1862 y 1868?', 'Bartolomé Mitre', ['Domingo F. Sarmiento', 'Nicolás Avellaneda', 'Justo José de Urquiza'], 'Lo siguió Sarmiento, entre 1868 y 1874.', 'mitre'],
  ['¿Cuál era el apodo de Ángel Vicente Peñaloza?', 'El Chacho', ['El Manco', 'El Restaurador', 'El Zorro'], 'El Manco era José María Paz, y el Restaurador de las Leyes, Rosas.', 'penaloza'],
  ['¿A quién llamaban la Chacha?', 'A Victoria Romero', ['A Martina Chapanay', 'A la Delfina', 'A Eulalia Ares'], 'Peleó junto a su esposo, el Chacho Peñaloza, y recibió un sablazo por defenderlo.', 'chacha'],
  ['¿Quién fundó el Álbum de Señoritas en 1854?', 'Juana Manso', ['Juana Manuela Gorriti', 'Mariquita Sánchez', 'Eduarda Mansilla'], 'Desde allí defendió la educación de las mujeres.', 'manso'],
  ['¿Cómo se llamaba el periódico que Petrona Rosende fundó en 1830?', 'La Aljaba', ['La Gazeta', 'El Mosquito', 'La Moda'], 'Estaba escrito por una mujer y dirigido a las mujeres.', 'rosende'],
  ['¿Con quién huyó Camila O’Gorman?', 'Con un sacerdote', ['Con un marinero inglés', 'Con un oficial de Lavalle', 'Con un pintor francés'], 'Se llamaba Ladislao Gutiérrez. Los fusilaron juntos en 1848.', 'camila'],
  ['¿En qué provincia fue la «Revolución de las Mujeres» de Eulalia Ares?', 'Catamarca', ['San Luis', 'Jujuy', 'Corrientes'], 'En 1862 tomaron el cuartel y depusieron al gobernador.', 'ares'],
  ['¿A qué guerra se opuso Felipe Varela cuando se alzó en 1866?', 'A la del Paraguay', ['A la del Brasil', 'A la del Pacífico', 'A la de Crimea'], 'Su proclama llamaba a la unión de los pueblos americanos.', 'felipevarela'],
  ['¿Cuántos disparos hubo en la batalla de Junín?', 'Ninguno', ['Uno solo', 'Más de mil', 'Veintiuno'], 'Se peleó a caballo, con sable y lanza, el 6 de agosto de 1824.', 'junin'],
  ['¿Quién comandaba el ejército vencedor en Junín?', 'Simón Bolívar', ['José de San Martín', 'Bernardo O’Higgins', 'Manuel Belgrano'], 'San Martín ya había dejado el Perú. Necochea cargó al frente de la caballería.', 'necochea'],
  ['Según el relato de Mitre, ¿dónde murió Falucho?', 'En el Callao', ['En Chacabuco', 'En San Lorenzo', 'En Montevideo'], 'En 1824 se negó a rendir honores a la bandera realista.', 'falucho'],
  ['¿Cuál es la ciudad más antigua del país?', 'Santiago del Estero', ['Córdoba', 'Buenos Aires', 'Mendoza'], 'Se la llama «Madre de Ciudades». La fecha oficial de su fundación es 1553.', 'santiago'],
  ['¿Cuál es la universidad más antigua del país?', 'La de Córdoba', ['La de Buenos Aires', 'La de La Plata', 'La de Tucumán'], 'Nació con los jesuitas, a comienzos del siglo XVII.', 'cordoba'],
  ['¿Desde dónde mandaba Calfucurá su confederación?', 'Desde Salinas Grandes', ['Desde los Llanos', 'Desde Humahuaca', 'Desde los Esteros del Iberá'], 'Controlaba la sal y los caminos del ganado en la pampa.', 'calfucura'],
  ['¿Con quién se reunió San Martín en Guayaquil en 1822?', 'Con Simón Bolívar', ['Con Bernardo O’Higgins', 'Con Antonio José de Sucre', 'Con Manuel Belgrano'], 'Hablaron a solas. Poco después, San Martín dejó el Perú.', 'sanmartin'],
  ['¿De qué país declaró San Martín la independencia en 1821?', 'Del Perú', ['De Bolivia', 'De Ecuador', 'De Paraguay'], 'La proclamó en Lima el 28 de julio.', 'sanmartin'],
  ['¿A quién le escribía cartas Guadalupe Cuenca sin saber que había muerto?', 'A Mariano Moreno', ['A Juan José Castelli', 'A Manuel Dorrego', 'A Bernardo de Monteagudo'], 'Era su esposo, y había muerto en el mar.', 'cuenca'],
];
const TRIVIA_ROUND = 5, TRIVIA_GOAL = 4, TRIVIA_PACKS = 1, TRIVIA_GOLD = 5; // Cada cinco rondas ganadas, una carta dorada.

/** Mezcla una lista siempre igual para la misma semilla. */
function seededShuffle(list, seed) {
  const random = seededRandom(seed), copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
  return copy;
}
/** Las cinco preguntas de una fecha: { n, order }, con las opciones ya mezcladas (la 0 es la correcta). Pasan todas antes de repetirse. */
function triviaRound(key = dayKey()) {
  const day = Math.floor(Date.parse(`${key}T00:00:00Z`) / 864e5), days = TRIVIA.length / TRIVIA_ROUND;
  const cycle = Math.floor(day / days);
  // Cada vuelta mezcla por separado las dos mitades, así una pregunta tarda por lo menos media vuelta en volver.
  const all = seededShuffle(TRIVIA.map((_, i) => i), 'patria trivia'), half = TRIVIA.length / 2;
  const deck = [all.slice(0, half), all.slice(half)].flatMap((part, i) => seededShuffle(part, `patria trivia ${cycle} ${i}`));
  const from = (day - cycle * days) * TRIVIA_ROUND;
  return deck.slice(from, from + TRIVIA_ROUND).map(n => ({ n, order: seededShuffle([0, 1, 2, 3], `patria trivia ${key} ${n}`) }));
}
const triviaPicks = (key = dayKey()) => profile.trivia.key === key ? profile.trivia.picks : [];
const triviaScore = (picks) => picks.filter(pick => pick === 0).length;

/** Anota una respuesta. Al cerrar la ronda entrega el premio y devuelve { won, packs, gold }; si no, null. */
function answerTrivia(key, pick) {
  const picks = [...triviaPicks(key), pick];
  if (picks.length > TRIVIA_ROUND || ![0, 1, 2, 3].includes(pick)) return null;
  profile.trivia = { key, picks };
  if (picks.length < TRIVIA_ROUND) return null;
  const score = triviaScore(picks), won = score >= TRIVIA_GOAL;
  if (score === TRIVIA_ROUND) profile.perfects += 1;
  if (!won) return { won, packs: 0, gold: null };
  profile.rounds += 1;
  profile.packs += TRIVIA_PACKS;
  return { won, packs: TRIVIA_PACKS, gold: profile.rounds % TRIVIA_GOLD === 0 ? giveGold() : null };
}

// ───────────── Pantalla ─────────────
let triviaView = null; // { key, at: pregunta a la vista, prize } mientras la pantalla está abierta.

function triviaSummary() {
  const picks = triviaPicks();
  if (picks.length === TRIVIA_ROUND) return `Hoy acertaste ${triviaScore(picks)} de ${TRIVIA_ROUND}. Mañana hay otra`;
  return picks.length ? `Vas por la pregunta ${picks.length + 1} de ${TRIVIA_ROUND}` : `${TRIVIA_ROUND} preguntas de historia${collectionDone() ? '' : `. Con ${TRIVIA_GOAL} aciertos, un sobre`}`;
}
const triviaGoldNote = () => { const left = TRIVIA_GOLD - profile.rounds % TRIVIA_GOLD; return missingGold().length ? `${left === 1 ? 'Falta' : 'Faltan'} ${plural(left, 'ronda ganada', 'rondas ganadas')} para una carta dorada.` : ''; };
const triviaMark = (ok) => `<i class="quiz-mark ${ok ? 'ok' : 'no'}" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="${ok ? 'M2 8.500L6 12.500 14 3.500' : 'M3 3L13 13M13 3L3 13'}"/></svg></i>`;

function renderTrivia() {
  triviaView ||= { key: dayKey(), at: Math.min(triviaPicks().length, TRIVIA_ROUND), prize: null };
  const { key, at, prize } = triviaView;
  const round = triviaRound(key), picks = triviaPicks(key);
  const head = (text) => `<div class="page-head"><div><h1>Trivia del día</h1><p>${text}</p></div><ol class="quiz-steps" aria-label="Preguntas de hoy">${round.map((_, i) => `<li class="${i < picks.length ? picks[i] ? 'no' : 'ok' : i === at ? 'now' : ''}"><span class="sr-only">Pregunta ${i + 1}${i < picks.length ? picks[i] ? ', mal' : ', bien' : ''}</span>${i < picks.length ? triviaMark(!picks[i]) : i + 1}</li>`).join('')}</ol></div>`;
  if (at >= TRIVIA_ROUND) {
    const score = triviaScore(picks), won = score >= TRIVIA_GOAL;
    $('screen-trivia').innerHTML = `${head(won ? score === TRIVIA_ROUND ? 'Ronda perfecta.' : 'Ronda ganada.' : `Hacían falta ${TRIVIA_GOAL} aciertos. Mañana hay otra ronda.`)}
      <div class="quiz-end"><p class="quiz-score" tabindex="-1"><b>${score}</b> de ${TRIVIA_ROUND}</p><div>
        ${won && !collectionDone() ? `<p><b>Sumaste ${plural(TRIVIA_PACKS, 'sobre', 'sobres')}.</b></p>` : ''}${prize?.gold ? `<p><b>Ganaste una carta dorada: ${cardOf(prize.gold).name}.</b></p>` : ''}
        <p>${triviaGoldNote()} Mañana hay cinco preguntas nuevas.</p>
        <div class="result-actions">${packsAvailable() ? '<button class="main-button" data-action="go" data-screen="packs">Abrir sobres</button>' : ''}<button class="quiet-button" data-action="go" data-screen="home">Volver al inicio</button></div></div>
        ${prize?.gold ? `<button class="${cardClass(prize.gold)} gilded" data-action="detail" data-card="${prize.gold}">${cardFace(prize.gold)}</button>` : ''}</div>
      <h2>Las respuestas de hoy</h2>
      <ol class="quiz-review">${round.map(({ n }, i) => { const [q, right, wrong, why, art] = TRIVIA[n]; return `<li><button class="mini" data-action="detail" data-card="${art}" aria-label="Ver la carta ${cardOf(art).name}">${artFor(art)}</button><div><h3>${q}</h3><p>${triviaMark(!picks[i])}<b>${right}.</b> ${why}${picks[i] ? ` <span class="quiz-yours">Elegiste: ${wrong[picks[i] - 1]}.</span>` : ''}</p></div></li>`; }).join('')}</ol>`;
    return;
  }
  const { n, order } = round[at], [q, right, wrong, why, art] = TRIVIA[n];
  const answered = at < picks.length, pick = picks[at];
  const last = at === TRIVIA_ROUND - 1;
  $('screen-trivia').innerHTML = `${head(`Un intento por día.${collectionDone() ? '' : ` Con ${TRIVIA_GOAL} aciertos ganás un sobre.`} ${triviaGoldNote()}`)}
    <div class="quiz ${answered ? 'answered' : ''}">
      <div class="quiz-card">${answered ? `<button class="${cardClass(art)}" data-action="detail" data-card="${art}">${cardFace(art)}</button>` : '<span class="card-back" aria-hidden="true"></span>'}</div>
      <div class="quiz-body"><p class="quiz-count">Pregunta ${at + 1} de ${TRIVIA_ROUND}</p><h2 id="quiz-question" tabindex="-1">${q}</h2>
        <div class="quiz-options" role="group" aria-labelledby="quiz-question">${order.map(o => `<button data-action="trivia-pick" data-id="${o}" class="${answered ? o === 0 ? 'ok' : o === pick ? 'no' : 'rest' : ''}" ${answered ? 'disabled' : ''}>${answered && (o === 0 || o === pick) ? triviaMark(o === 0) : ''}<span>${o ? wrong[o - 1] : right}</span></button>`).join('')}</div>
        <div class="quiz-why" role="status">${answered ? `<p><b>${pick ? `Respuesta correcta: ${right}.` : '¡Correcto!'}</b> ${why}</p>` : ''}</div>
        ${answered ? `<button class="main-button" data-action="trivia-next">${last ? 'Ver el resultado' : 'Siguiente pregunta'}</button>` : ''}</div>
    </div>`;
}
function pickTrivia(pick) {
  const view = triviaView;
  if (!view || triviaPicks(view.key).length !== view.at) return;
  const prize = answerTrivia(view.key, pick);
  if (prize) view.prize = prize;
  saveProfile();
  playSound(pick ? 'block' : 'buff');
  renderScreen();
  $('screen-trivia').querySelector('.quiz-body .main-button')?.focus({ preventScroll:true });
  $('screen-trivia').querySelector('.quiz-body .main-button')?.scrollIntoView({ block:'nearest' });
}
function nextTrivia() {
  triviaView.at += 1;
  if (triviaView.at === TRIVIA_ROUND) { if (triviaView.prize?.won) playSound('legend'); announceMedals(); }
  renderScreen();
  scrollTo(0, 0);
  $('screen-trivia').querySelector('#quiz-question, .quiz-score')?.focus({ preventScroll:true });
}
