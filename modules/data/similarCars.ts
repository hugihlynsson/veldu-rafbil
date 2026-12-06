// The cars each car's page offers as similar, and its review is written
// against, by slug. Picked by hand, from cars of the same kind and seats near
// it in price and range, so that every car is offered somewhere and none on
// too many pages. scripts/similar-cars.ts fills in a new car's entry from
// price and range alone: look it over, and offer the new car on a page or two.

const similarCars: Readonly<Record<string, ReadonlyArray<string>>> = {
  'audi-a2-e-tron-125-kw': [
    'volvo-ex30-twin-motor-performance',
    'volkswagen-id-3-neo-58-kwh',
    'kia-ev4-base',
  ],
  'audi-a2-e-tron-140-kw': [
    'bmw-ix1-edrive-20',
    'hyundai-ioniq-3-long-range',
    'mercedes-benz-eqa-suv-300-4matic',
  ],
  'audi-a2-e-tron-170-kw': [
    'mercedes-benz-cla-200',
    'polestar-2-long-range-dual-motor',
    'ford-capri-base',
  ],
  'audi-a2-e-tron-240-kw': [
    'audi-q4-e-tron-45-quattro',
    'mercedes-benz-gla-350-4matic',
    'volkswagen-id-3-gti',
  ],
  'audi-a6-e-tron-sportback-quattro': [
    'mercedes-benz-cla-350-4matic',
    'bmw-i4-40-xdrive',
    'polestar-4-long-range-dual-motor',
  ],
  'audi-a6-e-tron-avant-quattro': [
    'mercedes-benz-cla-shooting-brake-350-4matic',
    'volkswagen-id-7-gtx',
    'volvo-ex60-p10',
  ],
  'audi-e-tron-gt-quattro': [
    'porsche-taycan-4-plus',
    'bmw-i5-m60-xdrive',
    'mercedes-benz-cla-amg-45-4matic',
  ],
  'audi-q4-e-tron-45-quattro': [
    'volvo-ex40-recharge-twin',
    'audi-a2-e-tron-240-kw',
    'mercedes-benz-gla-350-4matic',
  ],
  'audi-q4-e-tron-sportback-quattro': [
    'skoda-enyaq-rs',
    'polestar-4-long-range-dual-motor',
    'toyota-bz4x-touring-awd',
  ],
  'audi-q6-e-tron-base': [
    'volvo-ex60-p10',
    'mercedes-benz-glc-300-4matic',
    'xpeng-g9-awd-performance',
  ],
  'audi-q6-e-tron-sportback': [
    'polestar-4-suv-long-range-dual-motor',
    'mercedes-benz-glc-300-4matic',
    'bmw-ix3-50-xdrive',
  ],
  'audi-sq6-e-tron-base': [
    'porsche-macan-4s-electric',
    'bmw-ix-xdrive-60-sport',
    'porsche-cayenne-base',
  ],
  'bmw-i3-40-xdrive': [
    'mercedes-benz-cla-350-4matic',
    'volkswagen-id-7-gtx',
    'audi-a6-e-tron-sportback-quattro',
  ],
  'bmw-i3-50-xdrive': [
    'bmw-i4-40-xdrive',
    'mercedes-benz-c-400-4matic',
    'mercedes-benz-cla-shooting-brake-350-4matic',
  ],
  'bmw-i4-40-xdrive': [
    'mercedes-benz-cla-350-4matic',
    'bmw-i3-50-xdrive',
    'mercedes-benz-c-400-4matic',
  ],
  'bmw-i4-m60-xdrive': [
    'mercedes-benz-cla-amg-45-4matic',
    'porsche-taycan-plus',
    'volvo-es90-twin-motor-performance',
  ],
  'bmw-i5-edrive40': [
    'lexus-es-350e',
    'volvo-es90-twin-motor',
    'mercedes-benz-c-400-4matic',
  ],
  'bmw-i5-m60-xdrive': [
    'porsche-taycan-4s-plus',
    'porsche-cayenne-s-coupe',
    'bmw-i7-60-xdrive',
  ],
  'bmw-i7-60-xdrive': [
    'mercedes-benz-eqs-580-4matic',
    'mercedes-benz-amg-gt-53-4matic',
    'bmw-i5-m60-xdrive',
  ],
  'bmw-ix-xdrive-45-sport': [
    'porsche-macan-4-electric',
    'mercedes-benz-eqe-suv-350-4matic',
    'polestar-3-performance',
  ],
  'bmw-ix-xdrive-60-sport': [
    'porsche-cayenne-base',
    'audi-sq6-e-tron-base',
    'mercedes-benz-eqe-suv-350-4matic',
  ],
  'bmw-ix1-edrive-20': [
    'mini-countryman-e',
    'opel-grandland-base',
    'byd-seal-u-base',
  ],
  'bmw-ix1-xdrive-30': [
    'mercedes-benz-eqa-suv-300-4matic',
    'mini-countryman-se-4x4',
    'volvo-ex40-recharge-twin',
  ],
  'bmw-ix3-40': [
    'polestar-4-suv-long-range-dual-motor',
    'mercedes-benz-gla-350-4matic',
    'tesla-model-y-performance',
  ],
  'bmw-ix3-50-xdrive': [
    'volvo-ex60-p12',
    'mercedes-benz-glc-400-4matic',
    'audi-q6-e-tron-base',
  ],
  'bmw-ix5-60-xdrive': [
    'bmw-ix-xdrive-60-sport',
    'porsche-cayenne-base',
    'mercedes-benz-eqe-suv-350-4matic',
  ],
  'byd-atto-3-evo-base': [
    'hongqi-ehs5-base',
    'xpeng-g6-awd-performance',
    'subaru-uncharted-base',
  ],
  'byd-dolphin-base': [
    'volkswagen-id-3-pro',
    'renault-r5-e-tech-52-kwh',
    'nissan-leaf-standard-range',
  ],
  'byd-seal-base': [
    'tesla-model-3-performance',
    'polestar-2-long-range-dual-motor',
    'mercedes-benz-cla-200',
  ],
  'byd-seal-u-base': [
    'opel-grandland-base',
    'byd-atto-3-evo-base',
    'mazda-cx-6e-78-kwh',
  ],
  'byd-sealion-7-base': [
    'tesla-model-y-long-range-dual-motor',
    'kia-ev6-2025-long-range-awd',
    'hongqi-ehs7-premium',
  ],
  'byd-tang-flagship': [
    'hyundai-ioniq-9-long-range-awd',
    'kia-ev9-base',
    'skoda-peaq-90x',
  ],
  'citroen-e-c4-base': [
    'fiat-600e-base',
    'peugeot-e-308-base',
    'renault-scenic-e-tech-ev60',
  ],
  'citroen-e-c5-aircross-comfort-range': [
    'peugeot-e-3008-base',
    'opel-grandland-base',
    'tesla-model-y-standard-range',
  ],
  'citroen-e-c5-aircross-long-range': [
    'renault-scenic-e-tech-ev87',
    'kia-ev5-base',
    'peugeot-e-3008-base',
  ],
  'fiat-500e-base': [
    'mini-aceman-e',
    'mini-cooper-se',
    'renault-r5-e-tech-52-kwh',
  ],
  'fiat-600e-base': [
    'citroen-e-c4-base',
    'volkswagen-id-cross-base',
    'jeep-avenger-base',
  ],
  'ford-capri-base': [
    'polestar-2-long-range-dual-motor',
    'tesla-model-3-long-range-fjorhjoladrif',
    'ford-explorer-er-awd',
  ],
  'ford-explorer-er-awd': [
    'volkswagen-id-4-pro-4motion',
    'skoda-elroq-85x',
    'hyundai-ioniq-5-long-range-awd',
  ],
  'ford-mustang-mach-e-lr-awd': [
    'tesla-model-y-long-range-dual-motor',
    'kia-ev6-2025-long-range-awd',
    'skoda-enyaq-85x',
  ],
  'ford-puma-base': [
    'mg-mgs5-comfort',
    'peugeot-e-2008-54-kwh',
    'leapmotor-b10-design',
  ],
  'hongqi-ehs5-base': [
    'peugeot-e-3008-base',
    'mazda-cx-6e-78-kwh',
    'skoda-elroq-85x',
  ],
  'hongqi-ehs7-premium': [
    'byd-sealion-7-base',
    'subaru-e-outback-base',
    'tesla-model-y-performance',
  ],
  'hyundai-inster-base': [
    'kia-ev2-standard-range',
    'jac-e30x-base',
    'leapmotor-b03x-design',
  ],
  'hyundai-inster-long-range': [
    'ford-puma-base',
    'gwm-ora-3-48-kwh',
    'renault-r5-e-tech-base',
  ],
  'hyundai-ioniq-3-standard-range': [
    'renault-r5-e-tech-52-kwh',
    'byd-dolphin-base',
    'peugeot-e-2008-54-kwh',
  ],
  'hyundai-ioniq-3-long-range': [
    'volkswagen-id-3-neo-58-kwh',
    'renault-r5-e-tech-52-kwh',
    'volkswagen-id-3-neo-79-kwh',
  ],
  'hyundai-ioniq-5-long-range-awd': [
    'kia-ev6-2025-long-range-awd',
    'tesla-model-y-long-range-dual-motor',
    'skoda-enyaq-85x',
  ],
  'hyundai-ioniq-9-long-range-awd': [
    'kia-ev9-base',
    'byd-tang-flagship',
    'xpeng-x9-awd-performance',
  ],
  'hyundai-ioniq-9-long-range-performance-awd': [
    'kia-ev9-gt',
    'volvo-ex90-twin-motor',
    'xpeng-x9-awd-performance',
  ],
  'hyundai-kona-electric-65-kwh': [
    'hongqi-ehs5-base',
    'volkswagen-id-3-neo-58-kwh',
    'tesla-model-y-standard-range',
  ],
  'hyundai-staria-electric-base': [
    'volkswagen-id-buzz-pro',
    'toyota-proace-verso-base',
    'kia-pv5-base',
  ],
  'jac-e30x-base': [
    'leapmotor-b03x-design',
    'mg-mg4-urban-long-range',
    'hyundai-inster-base',
  ],
  'jeep-avenger-base': [
    'fiat-600e-base',
    'suzuki-e-vitara-4x4-allgrip',
    'toyota-urban-cruiser-active-fwd',
  ],
  'kgm-torres-evx': [
    'xpeng-l03-rwd-long-range',
    'renault-scenic-e-tech-ev60',
    'volkswagen-id-cross-base',
  ],
  'kia-ev2-standard-range': [
    'volkswagen-id-polo-37-kwh',
    'opel-frontera-base',
    'gwm-ora-3-48-kwh',
  ],
  'kia-ev2-long-range': [
    'volkswagen-id-polo-52-kwh',
    'nissan-leaf-standard-range',
    'skoda-epiq-55',
  ],
  'kia-ev3-standard-range': [
    'peugeot-e-2008-54-kwh',
    'volkswagen-id-3-pro',
    'smart-1-pro',
  ],
  'kia-ev3-long-range': [
    'nissan-leaf-extended-range',
    'xpeng-l03-rwd-long-range',
    'hyundai-kona-electric-65-kwh',
  ],
  'kia-ev3-long-range-awd': [
    'skoda-elroq-85x',
    'subaru-uncharted-base',
    'hongqi-ehs5-base',
  ],
  'kia-ev4-base': [
    'volkswagen-id-3-neo-79-kwh',
    'tesla-model-3-long-range-afturhjoladrif',
    'audi-a2-e-tron-125-kw',
  ],
  'kia-ev4-fastback': [
    'tesla-model-3-long-range-afturhjoladrif',
    'mazda-6e-long-range',
    'nissan-leaf-extended-range',
  ],
  'kia-ev5-base': [
    'toyota-bz4x-touring-base',
    'nissan-ariya-base',
    'tesla-model-y-premium-long-range',
  ],
  'kia-ev5-awd': ['skoda-enyaq-85x', 'nissan-ariya-e-4orce', 'toyota-bz4x-awd'],
  'kia-ev6-2025-long-range-awd': [
    'hyundai-ioniq-5-long-range-awd',
    'tesla-model-y-long-range-dual-motor',
    'nissan-ariya-e-4orce',
  ],
  'kia-ev9-base': [
    'hyundai-ioniq-9-long-range-awd',
    'xpeng-x9-awd-performance',
    'xpeng-g9l-rwd-long-range',
  ],
  'kia-ev9-gt': [
    'hyundai-ioniq-9-long-range-performance-awd',
    'volvo-ex90-twin-motor',
    'lexus-tz-450e-standard-range',
  ],
  'kia-pv5-base': [
    'toyota-proace-city-verso-base',
    'mercedes-benz-eqt-200',
    'peugeot-e-5008-dual-motor',
  ],
  'leapmotor-t03-base': [
    'leapmotor-b03x-life',
    'mg-mg4-urban-standard-range',
    'hyundai-inster-base',
  ],
  'leapmotor-b03x-life': [
    'mg-mg4-urban-standard-range',
    'leapmotor-t03-base',
    'hyundai-inster-base',
  ],
  'leapmotor-b03x-design': [
    'leapmotor-b05-design',
    'mg-mg4-urban-long-range',
    'jac-e30x-base',
  ],
  'leapmotor-b05-pro': [
    'leapmotor-b03x-design',
    'mg-mg4-urban-long-range',
    'jac-e30x-base',
  ],
  'leapmotor-b05-design': [
    'mg-mg4-urban-long-range',
    'leapmotor-b10-design',
    'kia-ev2-standard-range',
  ],
  'leapmotor-b10-base': [
    'kia-ev2-standard-range',
    'opel-frontera-base',
    'mg-mg4-urban-long-range',
  ],
  'leapmotor-b10-design': [
    'kia-ev2-long-range',
    'mg-mgs5-comfort',
    'xpeng-l03-rwd-standard-range',
  ],
  'leapmotor-c10-pro': [
    'mg-mgs5-lux',
    'skoda-epiq-55',
    'kia-ev3-standard-range',
  ],
  'leapmotor-c10-promax': [
    'hyundai-kona-electric-65-kwh',
    'xpeng-g6-rwd-standard-range',
    'kgm-torres-evx',
  ],
  'leapmotor-c10-design-awd': [
    'suzuki-e-vitara-4x4-allgrip',
    'smart-1-pulse',
    'xpeng-g6-rwd-standard-range',
  ],
  'lexus-es-350e': [
    'bmw-i5-edrive40',
    'volvo-es90-twin-motor',
    'mercedes-benz-c-400-4matic',
  ],
  'lexus-es-500e': [
    'volvo-es90-twin-motor-performance',
    'bmw-i5-edrive40',
    'porsche-taycan-plus',
  ],
  'lexus-rz-350e': [
    'polestar-3-base',
    'mercedes-benz-glc-300-4matic',
    'audi-q6-e-tron-base',
  ],
  'lexus-rz-500e': [
    'polestar-3-performance',
    'porsche-macan-4-electric',
    'mercedes-benz-eqe-suv-350-4matic',
  ],
  'lexus-rz-550e-f-sport': [
    'porsche-macan-4s-electric',
    'audi-sq6-e-tron-base',
    'mercedes-benz-eqe-suv-350-4matic',
  ],
  'lexus-tz-450e-standard-range': [
    'volvo-ex90-twin-motor',
    'kia-ev9-gt',
    'hyundai-ioniq-9-long-range-performance-awd',
  ],
  'lexus-tz-450e-long-range': [
    'volvo-ex90-twin-motor-performance',
    'volvo-ex90-twin-motor',
    'mercedes-benz-eqs-suv-580-4matic',
  ],
  'lexus-tz-550e': [
    'mercedes-benz-eqs-suv-580-4matic',
    'volvo-ex90-twin-motor-performance',
    'kia-ev9-gt',
  ],
  'lexus-ux-300e': [
    'volvo-ex40-recharge-twin',
    'audi-q4-e-tron-45-quattro',
    'mercedes-benz-eqa-suv-300-4matic',
  ],
  'mazda-6e-long-range': [
    'tesla-model-3-afturhjoladrif',
    'kia-ev4-fastback',
    'nissan-leaf-extended-range',
  ],
  'mazda-cx-6e-78-kwh': [
    'smart-5-pro',
    'xpeng-g6-rwd-long-range',
    'peugeot-e-3008-base',
  ],
  'mercedes-benz-c-400-4matic': [
    'bmw-i4-40-xdrive',
    'audi-a6-e-tron-sportback-quattro',
    'bmw-i5-edrive40',
  ],
  'mercedes-benz-cla-200': [
    'polestar-2-long-range-performance',
    'audi-a2-e-tron-170-kw',
    'tesla-model-3-long-range-fjorhjoladrif',
  ],
  'mercedes-benz-cla-350-4matic': [
    'bmw-i4-40-xdrive',
    'audi-a6-e-tron-sportback-quattro',
    'tesla-model-3-performance',
  ],
  'mercedes-benz-cla-shooting-brake-350-4matic': [
    'audi-a6-e-tron-avant-quattro',
    'volkswagen-id-7-gtx',
    'volvo-ex60-p10',
  ],
  'mercedes-benz-cla-amg-45-4matic': [
    'bmw-i4-m60-xdrive',
    'porsche-taycan-plus',
    'volvo-es90-twin-motor-performance',
  ],
  'mercedes-benz-amg-gt-53-4matic': [
    'polestar-5-performance',
    'porsche-taycan-4s-plus',
    'mercedes-benz-eqs-580-4matic',
  ],
  'mercedes-benz-amg-gt-55-4matic': [
    'porsche-cayenne-turbo-coupe',
    'polestar-5-performance',
    'mercedes-benz-eqs-580-4matic',
  ],
  'mercedes-benz-amg-gt-63-4matic': [
    'porsche-cayenne-turbo-coupe',
    'porsche-cayenne-turbo',
    'polestar-5-performance',
  ],
  'mercedes-benz-amg-gt-suv-53-4matic': [
    'range-rover-sport-electric-ev550',
    'porsche-cayenne-s',
    'mercedes-benz-amg-gt-53-4matic',
  ],
  'mercedes-benz-eqa-suv-300-4matic': [
    'bmw-ix1-xdrive-30',
    'mini-countryman-se-4x4',
    'audi-q4-e-tron-45-quattro',
  ],
  'mercedes-benz-gla-350-4matic': [
    'polestar-4-suv-long-range-dual-motor',
    'bmw-ix3-40',
    'tesla-model-y-performance',
  ],
  'mercedes-benz-glb-350-4matic-eq': [
    'skoda-peaq-90x',
    'hyundai-ioniq-9-long-range-awd',
    'byd-tang-flagship',
  ],
  'mercedes-benz-glc-300-4matic': [
    'audi-q6-e-tron-base',
    'bmw-ix3-40',
    'volvo-ex60-p10',
  ],
  'mercedes-benz-glc-400-4matic': [
    'bmw-ix3-50-xdrive',
    'volvo-ex60-p12',
    'audi-q6-e-tron-sportback',
  ],
  'mercedes-benz-eqe-suv-350-4matic': [
    'bmw-ix-xdrive-45-sport',
    'lexus-rz-500e',
    'porsche-macan-4-electric',
  ],
  'mercedes-benz-eqs-580-4matic': [
    'mercedes-benz-amg-gt-55-4matic',
    'porsche-taycan-4s-plus',
    'bmw-i7-60-xdrive',
  ],
  'mercedes-benz-eqs-suv-580-4matic': [
    'lexus-tz-550e',
    'volvo-ex90-twin-motor-performance',
    'porsche-cayenne-turbo',
  ],
  'mercedes-benz-eqt-200': [
    'toyota-proace-city-verso-base',
    'hyundai-staria-electric-base',
    'kia-pv5-base',
  ],
  'mercedes-benz-eqv-300': [
    'mercedes-benz-vle-300',
    'mercedes-benz-evito-tourer',
    'volkswagen-id-buzz-gtx',
  ],
  'mercedes-benz-vle-300': [
    'mercedes-benz-eqv-300',
    'volkswagen-id-buzz-gtx',
    'kia-ev9-gt',
  ],
  'mercedes-benz-vle-400-4matic': [
    'volvo-ex90-twin-motor-performance',
    'kia-ev9-gt',
    'volkswagen-id-buzz-gtx',
  ],
  'mercedes-benz-g-class-580-eq': [
    'range-rover-electric-ev450',
    'porsche-cayenne-turbo',
    'mercedes-benz-eqs-suv-580-4matic',
  ],
  'mercedes-benz-evito-tourer': [
    'mercedes-benz-eqv-300',
    'hyundai-staria-electric-base',
    'toyota-proace-verso-base',
  ],
  'mg-cyberster-gt': [
    'tesla-model-3-performance',
    'polestar-4-long-range-dual-motor',
    'byd-seal-base',
  ],
  'mg-mg4-urban-standard-range': [
    'leapmotor-b03x-life',
    'hyundai-inster-base',
    'jac-e30x-base',
  ],
  'mg-mg4-urban-long-range': [
    'jac-e30x-base',
    'leapmotor-b05-design',
    'leapmotor-b03x-design',
  ],
  'mg-mgs5-comfort': [
    'leapmotor-b10-design',
    'ford-puma-base',
    'kia-ev3-standard-range',
  ],
  'mg-mgs5-lux': [
    'kgm-torres-evx',
    'volkswagen-id-cross-base',
    'kia-ev3-long-range',
  ],
  'mg-mgs6-dual-motor': [
    'subaru-uncharted-base',
    'smart-3-pulse',
    'skoda-elroq-85x',
  ],
  'mini-aceman-e': [
    'volvo-ex30-single-motor-extended-range',
    'mini-cooper-se',
    'fiat-600e-base',
  ],
  'mini-cooper-se': [
    'mini-aceman-e',
    'renault-r5-e-tech-52-kwh',
    'fiat-500e-base',
  ],
  'mini-countryman-e': [
    'bmw-ix1-edrive-20',
    'mercedes-benz-eqa-suv-300-4matic',
    'kia-ev5-base',
  ],
  'mini-countryman-se-4x4': [
    'bmw-ix1-xdrive-30',
    'mercedes-benz-eqa-suv-300-4matic',
    'volvo-ex30-cross-country-twin-motor-performance',
  ],
  'nissan-ariya-base': [
    'kia-ev5-base',
    'toyota-bz4x-base',
    'hyundai-ioniq-5-long-range-awd',
  ],
  'nissan-ariya-e-4orce': [
    'toyota-bz4x-awd',
    'kia-ev6-2025-long-range-awd',
    'kia-ev5-awd',
  ],
  'nissan-leaf-standard-range': [
    'skoda-epiq-55',
    'volkswagen-id-polo-52-kwh',
    'byd-dolphin-base',
  ],
  'nissan-leaf-extended-range': [
    'kia-ev3-long-range',
    'mazda-6e-long-range',
    'kia-ev4-fastback',
  ],
  'opel-frontera-base': [
    'ford-puma-base',
    'kia-ev2-standard-range',
    'mg-mgs5-comfort',
  ],
  'opel-grandland-base': [
    'citroen-e-c5-aircross-long-range',
    'peugeot-e-3008-base',
    'bmw-ix1-edrive-20',
  ],
  'opel-grandland-awd': [
    'peugeot-e-3008-dual-motor',
    'subaru-solterra-base',
    'kia-ev5-awd',
  ],
  'gwm-ora-3-48-kwh': [
    'renault-r5-e-tech-base',
    'hyundai-inster-long-range',
    'kia-ev2-standard-range',
  ],
  'peugeot-e-2008-54-kwh': [
    'renault-r4-e-tech-base',
    'ford-puma-base',
    'fiat-600e-base',
  ],
  'peugeot-e-308-base': [
    'volkswagen-id-3-neo-58-kwh',
    'citroen-e-c4-base',
    'kia-ev4-fastback',
  ],
  'peugeot-e-308-sw-base': [
    'renault-scenic-e-tech-ev60',
    'mazda-6e-long-range',
    'kia-ev3-long-range',
  ],
  'peugeot-e-3008-base': [
    'citroen-e-c5-aircross-comfort-range',
    'skoda-elroq-85x',
    'renault-scenic-e-tech-ev87',
  ],
  'peugeot-e-3008-dual-motor': [
    'opel-grandland-awd',
    'skoda-elroq-85x',
    'volkswagen-id-4-pro-4motion',
  ],
  'peugeot-e-5008-base': [
    'kia-pv5-base',
    'skoda-peaq-90x',
    'mercedes-benz-glb-350-4matic-eq',
  ],
  'peugeot-e-5008-dual-motor': [
    'skoda-peaq-90x',
    'kia-pv5-base',
    'mercedes-benz-glb-350-4matic-eq',
  ],
  'peugeot-e-rifter-base': [
    'toyota-proace-city-verso-base',
    'peugeot-e-5008-base',
    'mercedes-benz-eqt-200',
  ],
  'peugeot-e-traveller-base': [
    'toyota-proace-verso-base',
    'hyundai-staria-electric-base',
    'mercedes-benz-evito-tourer',
  ],
  'polestar-2-long-range-dual-motor': [
    'tesla-model-3-long-range-fjorhjoladrif',
    'ford-capri-base',
    'byd-seal-base',
  ],
  'polestar-2-long-range-performance': [
    'mercedes-benz-cla-200',
    'tesla-model-3-performance',
    'volvo-ec40-twin-motor',
  ],
  'polestar-3-base': [
    'mercedes-benz-glc-400-4matic',
    'volvo-ex60-p12',
    'lexus-rz-350e',
  ],
  'polestar-3-performance': [
    'porsche-macan-4-electric',
    'bmw-ix-xdrive-45-sport',
    'lexus-rz-500e',
  ],
  'polestar-4-long-range-dual-motor': [
    'tesla-model-y-performance',
    'smart-5-brabus',
    'volkswagen-id-7-gtx',
  ],
  'polestar-4-suv-long-range-dual-motor': [
    'volkswagen-id-7-gtx',
    'skoda-enyaq-rs',
    'bmw-ix3-40',
  ],
  'polestar-5-performance': [
    'bmw-i5-m60-xdrive',
    'porsche-taycan-4s-cross-turismo',
    'mercedes-benz-amg-gt-53-4matic',
  ],
  'porsche-macan-4-electric': [
    'polestar-3-performance',
    'bmw-ix-xdrive-45-sport',
    'mercedes-benz-eqe-suv-350-4matic',
  ],
  'porsche-macan-4s-electric': [
    'bmw-ix-xdrive-45-sport',
    'polestar-3-performance',
    'lexus-rz-550e-f-sport',
  ],
  'porsche-taycan-plus': [
    'mercedes-benz-cla-amg-45-4matic',
    'bmw-i4-m60-xdrive',
    'audi-e-tron-gt-quattro',
  ],
  'porsche-taycan-4-plus': [
    'audi-e-tron-gt-quattro',
    'porsche-cayenne-base',
    'bmw-i4-m60-xdrive',
  ],
  'porsche-taycan-4s-plus': [
    'bmw-i5-m60-xdrive',
    'polestar-5-performance',
    'porsche-cayenne-s',
  ],
  'porsche-taycan-4-cross-turismo': [
    'audi-a6-e-tron-avant-quattro',
    'porsche-cayenne-coupe',
    'bmw-ix-xdrive-60-sport',
  ],
  'porsche-taycan-4s-cross-turismo': [
    'porsche-cayenne-s',
    'bmw-i5-m60-xdrive',
    'audi-a6-e-tron-avant-quattro',
  ],
  'porsche-cayenne-base': [
    'bmw-ix5-60-xdrive',
    'audi-sq6-e-tron-base',
    'porsche-macan-4s-electric',
  ],
  'porsche-cayenne-coupe': [
    'bmw-ix-xdrive-60-sport',
    'porsche-taycan-4-cross-turismo',
    'audi-sq6-e-tron-base',
  ],
  'porsche-cayenne-s': [
    'bmw-ix-xdrive-60-sport',
    'range-rover-sport-electric-ev450',
    'mercedes-benz-amg-gt-suv-53-4matic',
  ],
  'porsche-cayenne-s-coupe': [
    'bmw-ix-xdrive-60-sport',
    'porsche-taycan-4s-cross-turismo',
    'range-rover-electric-ev450',
  ],
  'porsche-cayenne-turbo': [
    'range-rover-electric-ev450',
    'mercedes-benz-g-class-580-eq',
    'mercedes-benz-eqs-suv-580-4matic',
  ],
  'porsche-cayenne-turbo-coupe': [
    'range-rover-electric-ev550',
    'mercedes-benz-g-class-580-eq',
    'mercedes-benz-amg-gt-63-4matic',
  ],
  'range-rover-electric-ev450': [
    'mercedes-benz-eqs-suv-580-4matic',
    'range-rover-sport-electric-ev550',
    'porsche-cayenne-turbo',
  ],
  'range-rover-electric-ev550': [
    'porsche-cayenne-turbo-coupe',
    'mercedes-benz-g-class-580-eq',
    'mercedes-benz-eqs-580-4matic',
  ],
  'range-rover-sport-electric-ev450': [
    'porsche-cayenne-s',
    'bmw-ix-xdrive-60-sport',
    'range-rover-electric-ev450',
  ],
  'range-rover-sport-electric-ev550': [
    'mercedes-benz-amg-gt-suv-53-4matic',
    'mercedes-benz-eqs-suv-580-4matic',
    'range-rover-electric-ev550',
  ],
  'renault-r4-e-tech-base': [
    'peugeot-e-2008-54-kwh',
    'renault-r5-e-tech-52-kwh',
    'smart-1-pro',
  ],
  'renault-r5-e-tech-base': [
    'volkswagen-id-polo-37-kwh',
    'gwm-ora-3-48-kwh',
    'hyundai-inster-long-range',
  ],
  'renault-r5-e-tech-52-kwh': [
    'volkswagen-id-polo-52-kwh',
    'renault-r4-e-tech-base',
    'hyundai-ioniq-3-standard-range',
  ],
  'renault-scenic-e-tech-ev60': [
    'peugeot-e-308-sw-base',
    'xpeng-g6-rwd-standard-range',
    'kgm-torres-evx',
  ],
  'renault-scenic-e-tech-ev87': [
    'xpeng-g6-rwd-long-range',
    'peugeot-e-3008-base',
    'kia-ev4-base',
  ],
  'skoda-epiq-55': [
    'volkswagen-id-polo-52-kwh',
    'kia-ev2-long-range',
    'ford-puma-base',
  ],
  'skoda-elroq-85': [
    'xpeng-g6-rwd-long-range',
    'peugeot-e-3008-base',
    'tesla-model-y-standard-range',
  ],
  'skoda-elroq-85x': [
    'kia-ev3-long-range-awd',
    'peugeot-e-3008-dual-motor',
    'volkswagen-id-4-pro-4motion',
  ],
  'skoda-elroq-rs': [
    'volkswagen-id-4-gtx',
    'ford-mustang-mach-e-lr-awd',
    'tesla-model-y-long-range-dual-motor',
  ],
  'skoda-enyaq-85x': [
    'kia-ev5-awd',
    'smart-5-pulse',
    'ford-mustang-mach-e-lr-awd',
  ],
  'skoda-enyaq-rs': [
    'volkswagen-id-4-gtx',
    'smart-5-brabus',
    'audi-q4-e-tron-sportback-quattro',
  ],
  'skoda-peaq-90x': [
    'peugeot-e-5008-dual-motor',
    'mercedes-benz-glb-350-4matic-eq',
    'byd-tang-flagship',
  ],
  'smart-1-pro': [
    'kia-ev3-standard-range',
    'xpeng-l03-rwd-standard-range',
    'mg-mgs5-lux',
  ],
  'smart-1-pulse': [
    'leapmotor-c10-design-awd',
    'suzuki-e-vitara-4x4-allgrip',
    'xpeng-l03-awd-performance',
  ],
  'smart-1-brabus': [
    'volvo-ex30-twin-motor-performance',
    'smart-3-brabus',
    'volkswagen-id-polo-gti',
  ],
  'smart-3-pulse': [
    'volvo-ex30-twin-motor-performance',
    'toyota-urban-cruiser-active-awd',
    'mg-mgs6-dual-motor',
  ],
  'smart-3-brabus': [
    'volvo-ex30-twin-motor-performance',
    'smart-1-brabus',
    'xpeng-g6-awd-performance',
  ],
  'smart-5-pro': [
    'xpeng-g6-rwd-standard-range',
    'mazda-cx-6e-78-kwh',
    'tesla-model-y-standard-range',
  ],
  'smart-5-pulse': [
    'skoda-enyaq-85x',
    'ford-mustang-mach-e-lr-awd',
    'kia-ev5-base',
  ],
  'smart-5-brabus': [
    'tesla-model-y-performance',
    'skoda-enyaq-rs',
    'polestar-4-suv-long-range-dual-motor',
  ],
  'subaru-e-outback-base': [
    'toyota-bz4x-touring-awd',
    'byd-sealion-7-base',
    'kia-ev5-awd',
  ],
  'subaru-solterra-base': [
    'toyota-bz4x-awd',
    'kia-ev6-2025-long-range-awd',
    'hyundai-ioniq-5-long-range-awd',
  ],
  'subaru-uncharted-base': [
    'mg-mgs6-dual-motor',
    'toyota-c-hr-awd',
    'kia-ev3-long-range-awd',
  ],
  'suzuki-e-vitara-4x4-allgrip': [
    'jeep-avenger-base',
    'smart-1-pulse',
    'toyota-urban-cruiser-active-fwd',
  ],
  'tesla-model-3-afturhjoladrif': [
    'mazda-6e-long-range',
    'kia-ev4-fastback',
    'nissan-leaf-extended-range',
  ],
  'tesla-model-3-long-range-afturhjoladrif': [
    'kia-ev4-fastback',
    'mazda-6e-long-range',
    'nissan-leaf-extended-range',
  ],
  'tesla-model-3-long-range-fjorhjoladrif': [
    'polestar-2-long-range-dual-motor',
    'kia-ev4-fastback',
    'byd-seal-base',
  ],
  'tesla-model-3-performance': [
    'byd-seal-base',
    'polestar-2-long-range-performance',
    'mg-cyberster-gt',
  ],
  'tesla-model-y-standard-range': [
    'xpeng-g6-rwd-standard-range',
    'skoda-elroq-85x',
    'hyundai-kona-electric-65-kwh',
  ],
  'tesla-model-y-premium-long-range': [
    'skoda-enyaq-85x',
    'toyota-c-hr-77-kwh',
    'kia-ev5-base',
  ],
  'tesla-model-y-long-range-dual-motor': [
    'ford-mustang-mach-e-lr-awd',
    'kia-ev6-2025-long-range-awd',
    'skoda-enyaq-85x',
  ],
  'tesla-model-y-performance': [
    'polestar-4-long-range-dual-motor',
    'smart-5-brabus',
    'hongqi-ehs7-premium',
  ],
  'toyota-bz4x-base': [
    'nissan-ariya-base',
    'kia-ev5-base',
    'subaru-solterra-base',
  ],
  'toyota-bz4x-awd': [
    'subaru-solterra-base',
    'nissan-ariya-e-4orce',
    'kia-ev6-2025-long-range-awd',
  ],
  'toyota-bz4x-touring-base': [
    'subaru-e-outback-base',
    'kia-ev5-base',
    'smart-5-pulse',
  ],
  'toyota-bz4x-touring-awd': [
    'subaru-e-outback-base',
    'skoda-enyaq-rs',
    'smart-5-brabus',
  ],
  'toyota-c-hr-base': [
    'peugeot-e-3008-base',
    'bmw-ix1-edrive-20',
    'volvo-ex30-single-motor-extended-range',
  ],
  'toyota-c-hr-77-kwh': [
    'tesla-model-y-premium-long-range',
    'nissan-ariya-base',
    'kia-ev5-base',
  ],
  'toyota-c-hr-awd': [
    'subaru-uncharted-base',
    'byd-sealion-7-base',
    'nissan-ariya-e-4orce',
  ],
  'toyota-proace-city-verso-base': [
    'mercedes-benz-eqt-200',
    'kia-pv5-base',
    'hyundai-staria-electric-base',
  ],
  'toyota-proace-verso-base': [
    'hyundai-staria-electric-base',
    'volkswagen-id-buzz-pro',
    'mercedes-benz-eqv-300',
  ],
  'toyota-urban-cruiser-active-fwd': [
    'suzuki-e-vitara-4x4-allgrip',
    'jeep-avenger-base',
    'kia-ev3-long-range',
  ],
  'toyota-urban-cruiser-active-awd': [
    'suzuki-e-vitara-4x4-allgrip',
    'smart-3-pulse',
    'smart-1-pulse',
  ],
  'volkswagen-id-buzz-pro': [
    'hyundai-staria-electric-base',
    'toyota-proace-verso-base',
    'skoda-peaq-90x',
  ],
  'volkswagen-id-buzz-gtx': [
    'hyundai-ioniq-9-long-range-awd',
    'xpeng-x9-awd-performance',
    'kia-pv5-base',
  ],
  'volkswagen-id-polo-37-kwh': [
    'renault-r5-e-tech-base',
    'kia-ev2-standard-range',
    'hyundai-ioniq-3-standard-range',
  ],
  'volkswagen-id-polo-52-kwh': [
    'skoda-epiq-55',
    'renault-r5-e-tech-52-kwh',
    'byd-dolphin-base',
  ],
  'volkswagen-id-polo-gti': [
    'mini-cooper-se',
    'smart-1-brabus',
    'volkswagen-id-3-gti',
  ],
  'volkswagen-id-cross-base': [
    'citroen-e-c4-base',
    'fiat-600e-base',
    'renault-scenic-e-tech-ev60',
  ],
  'volkswagen-id-3-pro': [
    'byd-dolphin-base',
    'kia-ev3-standard-range',
    'hyundai-ioniq-3-long-range',
  ],
  'volkswagen-id-3-neo-58-kwh': [
    'peugeot-e-308-base',
    'hyundai-ioniq-3-long-range',
    'kia-ev3-long-range',
  ],
  'volkswagen-id-3-neo-79-kwh': [
    'kia-ev4-base',
    'hyundai-ioniq-3-long-range',
    'renault-scenic-e-tech-ev87',
  ],
  'volkswagen-id-3-gti': [
    'audi-a2-e-tron-240-kw',
    'skoda-elroq-rs',
    'tesla-model-3-performance',
  ],
  'volkswagen-id-4-gtx': [
    'volkswagen-id-tiguan-pro-4motion',
    'skoda-elroq-rs',
    'ford-mustang-mach-e-lr-awd',
  ],
  'volkswagen-id-4-pro-4motion': [
    'volkswagen-id-tiguan-pro-4motion',
    'ford-explorer-er-awd',
    'xpeng-g6-awd-performance',
  ],
  'volkswagen-id-tiguan-pro-4motion': [
    'volkswagen-id-4-pro-4motion',
    'skoda-enyaq-85x',
    'hyundai-ioniq-5-long-range-awd',
  ],
  'volkswagen-id-7-gtx': [
    'polestar-4-long-range-dual-motor',
    'bmw-i3-40-xdrive',
    'audi-a6-e-tron-avant-quattro',
  ],
  'volvo-ec40-twin-motor': [
    'bmw-ix1-xdrive-30',
    'audi-q4-e-tron-45-quattro',
    'volvo-ex40-p8-awd',
  ],
  'volvo-ec40-p8-awd': [
    'volvo-ex40-p8-awd',
    'audi-q4-e-tron-45-quattro',
    'skoda-enyaq-rs',
  ],
  'volvo-es90-twin-motor': [
    'bmw-i5-edrive40',
    'mercedes-benz-c-400-4matic',
    'audi-a6-e-tron-sportback-quattro',
  ],
  'volvo-es90-twin-motor-performance': [
    'mercedes-benz-cla-amg-45-4matic',
    'bmw-i4-m60-xdrive',
    'lexus-es-500e',
  ],
  'volvo-ex40-recharge-twin': [
    'audi-q4-e-tron-45-quattro',
    'bmw-ix1-xdrive-30',
    'volvo-ec40-twin-motor',
  ],
  'volvo-ex40-p8-awd': [
    'volvo-ec40-p8-awd',
    'audi-q4-e-tron-45-quattro',
    'skoda-enyaq-rs',
  ],
  'volvo-ex30-single-motor': [
    'mini-aceman-e',
    'smart-1-pro',
    'kia-ev3-standard-range',
  ],
  'volvo-ex30-single-motor-extended-range': [
    'smart-1-pro',
    'toyota-c-hr-base',
    'mini-countryman-e',
  ],
  'volvo-ex30-twin-motor-performance': [
    'smart-3-pulse',
    'audi-a2-e-tron-140-kw',
    'mg-mgs6-dual-motor',
  ],
  'volvo-ex30-cross-country-twin-motor-performance': [
    'mini-countryman-se-4x4',
    'smart-3-brabus',
    'volvo-ex40-recharge-twin',
  ],
  'volvo-ex60-p10': [
    'audi-q6-e-tron-base',
    'bmw-ix3-40',
    'mercedes-benz-glc-300-4matic',
  ],
  'volvo-ex60-p12': [
    'bmw-ix3-50-xdrive',
    'mercedes-benz-glc-400-4matic',
    'audi-q6-e-tron-base',
  ],
  'volvo-ex90-twin-motor': [
    'kia-ev9-gt',
    'hyundai-ioniq-9-long-range-performance-awd',
    'mercedes-benz-vle-300',
  ],
  'volvo-ex90-twin-motor-performance': [
    'kia-ev9-gt',
    'mercedes-benz-vle-400-4matic',
    'lexus-tz-450e-long-range',
  ],
  'xpeng-g6-rwd-standard-range': [
    'tesla-model-y-standard-range',
    'renault-scenic-e-tech-ev60',
    'smart-5-pro',
  ],
  'xpeng-g6-rwd-long-range': [
    'skoda-elroq-85x',
    'peugeot-e-3008-base',
    'renault-scenic-e-tech-ev87',
  ],
  'xpeng-g6-awd-performance': [
    'tesla-model-y-long-range-dual-motor',
    'volkswagen-id-4-pro-4motion',
    'skoda-elroq-85x',
  ],
  'xpeng-g9-awd-performance': [
    'volvo-ex60-p10',
    'mercedes-benz-glc-300-4matic',
    'tesla-model-y-performance',
  ],
  'xpeng-g9l-rwd-long-range': [
    'hyundai-ioniq-9-long-range-awd',
    'byd-tang-flagship',
    'xpeng-x9-awd-performance',
  ],
  'xpeng-g9l-awd-performance': [
    'xpeng-x9-awd-performance',
    'kia-ev9-base',
    'hyundai-ioniq-9-long-range-awd',
  ],
  'xpeng-l03-rwd-standard-range': [
    'smart-1-pro',
    'kia-ev3-standard-range',
    'leapmotor-b10-design',
  ],
  'xpeng-l03-rwd-long-range': [
    'kia-ev3-long-range',
    'tesla-model-y-standard-range',
    'hyundai-kona-electric-65-kwh',
  ],
  'xpeng-l03-awd-performance': [
    'leapmotor-c10-design-awd',
    'smart-1-pulse',
    'xpeng-g6-rwd-standard-range',
  ],
  'xpeng-x9-awd-performance': [
    'kia-ev9-base',
    'xpeng-g9l-awd-performance',
    'volkswagen-id-buzz-gtx',
  ],
}

export default similarCars
