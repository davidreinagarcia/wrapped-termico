// TODO EL CONTENIDO VA AQUÍ. Persona y datos de ejemplo, inventados.
const themes = await (await fetch('themes.json')).json();
const art = n => `art/${n}.webp`;
const C = { Redes: '#7DB8FF', Física: '#FF9D5C', Mates: '#3FDDB4', Código: '#FFC53D' };

export default { title: 'Tu cuatrimestre en calor', mark: 'art/mark.svg', themes, pages: [
  { type: 'full', theme: 'brasa', image: art('chip'), alt: 'Un procesador visto con cámara térmica', title: 'Alex, este es el Wrapped de tu cuatrimestre', body: 'Toca para empezar' },
  { type: 'teaser', theme: 'brasa', art: 'arcs', title: 'Apuntaste cada rato de estudio en el calendario', body: 'Lo hemos pasado por la cámara térmica.' },
  { type: 'count', theme: 'brasa', art: 'rings', label: 'Has estudiado', value: 120, unit: 'horas', body: 'Son cinco días enteros, con sus noches.' },
  { type: 'stat', theme: 'brasa', art: 'blobs', title: 'Súmale **100 horas** de clases', body: 'En total, 220 horas.' },
  { type: 'heat', theme: 'lima', art: 'fan', dim: .4, title: 'Tu calendario de esfuerzo', body: 'Cuanto más caliente, más horas. El recuadro blanco es el día récord.',
    rows: ['-12101210121', '-21012101210', '-10121012101', '112210121012', '101121012101', '02101312101-', '11021041210-'], mark: [6, 6] },
  { type: 'weeks', theme: 'lima', art: 'rings', dim: .3, title: 'La séptima semana cerraste con **20 horas**', alt: 'Horas por semana. La séptima es la más alta, con 20 horas', legend: C, peak: [6, '20 h'],
    labels: ['sem 1', '', '', 'sem 4', '', '', 'sem 7', '', '', 'sem 10', '', ''],
    data: [[1,2,1,1],[2,2,1,2],[1,4,2,2],[3,3,2,1],[2,3,2,3],[1,5,3,3],[4,8,4,4],[2,3,1,4],[3,2,2,2],[1,3,2,1],[2,2,1,3],[1,2,2,1]] },
  { type: 'full', theme: 'oro', image: art('lampara'), alt: 'Una lámpara de escritorio junto a un portátil', title: 'Tu hora de oro fue de 19:00 a 20:00', body: 'La lámpara del escritorio puede confirmarlo.' },
  { type: 'pack', theme: 'rosa', art: 'rings', title: ['Tu', 'Top 2', 'del', 'cuatri'], foot: 'Del 2 al 1', hint: 'Toca el sobre para abrirlo' },
  { type: 'card', theme: 'verde', art: 'blobs', rank: 2, image: art('mates'), name: 'Mates', stats: [['Estudio', '23 h'], ['Sesiones', '20']], back: 'Aquí va un mensaje escrito para esa persona.', hint: 'Gira el cromo, detrás hay algo escrito' },
  { type: 'card', theme: 'brasa', art: 'arcs', rank: 1, image: art('fisica'), name: 'Física', stats: [['Estudio', '39 h'], ['Sesiones', '30']], back: 'El primer puesto del ranking entra girando y a oscuras.' },
  { type: 'list', theme: 'brasa', art: 'rings', dim: .3, title: 'Lo que más horas te pidió', rows: [{ name: 'Ejercicios', note: '12 h' }, { name: 'Proyecto', note: '9 h' }, { name: 'Laboratorio', note: '7 h' }] },
  { type: 'full', theme: 'azul', image: art('tranvia'), alt: 'Un tranvía de noche visto con cámara térmica', title: 'Pasaste 40 horas de camino a clase', body: 'Casi dos días enteros.' },
  { type: 'bars', theme: 'azul', art: 'blobs', dim: .4, title: 'El tranvía ganó', rows: [{ name: 'Tranvía', value: 25, text: '25 h' }, { name: 'Autobús', value: 10, text: '10 h' }, { name: 'Coche', value: 5, text: '5 h' }] },
  { type: 'letter', theme: 'brasa', art: 'blobs', dim: .55, lines: ['Alex:', 'Este es el sitio para una carta corta.', 'Escríbela tú. Se nota.'], sign: 'Tu firma' },
  { type: 'recap', theme: 'brasa', art: 'arcs', dim: .5, image: art('chip'), title: 'El cuatrimestre de Alex', alt: 'Resumen con datos de ejemplo', cells: [['Horas de estudio', '120 h'], ['Horas en clase', '100 h'], ['Mejor semana', '20 h'], ['Asignatura nº 1', 'Física']], foot: 'Datos de ejemplo' },
] };
