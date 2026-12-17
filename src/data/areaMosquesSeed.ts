export interface SeedMosque {
  name: string;
  area: string;
  lat?: number;
  lng?: number;
  distanceKm?: number | null;
}

export const AREA_MOSQUES: Record<string, string[]> = {
  'Bashundhara R/A': [
    'Umme Kulsum Jame Mosque',
    'Bashundhara Mosque',
    'Jamuna Future Park Central Masjid',
  ],
  Banani: [
    'Banani Central Jame Masjid',
    'Jamia Madania Baridhara Mosque',
    'DOHS Baridhara Mosque',
  ],
  'Badda / Rampura': [
    'Masjid Al Mustafa',
    'Baiting Huda Jame Masjid Complex',
    'Sayednogor Mosjid Madrasa',
    'Adarsha Nagar Jame Mosjid',
    'Moddho Badda Puratun Paka Jame Mosjid',
    'Moddho Badda School Road Jame Mosjid',
    'Baitul Abedin Jame Mosjid',
    'Mosjidul Eqram',
    'Moynarbag Mosjid',
    'Loyhartec Baitul Jannat Jame Mosjid',
    'Vatara Mor Shahi Jame Masjid',
  ],
  'Maniknagar / Jatrabari': [
    'Maniknagar Jame Masjid',
    'Manik Nagar Jheelpar Jame Mosjid',
    'Maniknagar Model High School Jame Masjid',
    'Madina Monawaah Jame Masjid',
    'East Maniknagar Jame Masjid',
    'Baitul Mojid Jame Masjid',
    'South Mugda Madrasha-Mosque',
    'Kazir Dargha Jame Masjid',
    'Gausul Azam Jame Masjid',
    'Saidabad Baitul Rahmat Jame Masjid',
    'Masjid An Nur',
    'Mohammadia Jame Masjid',
    'Dhalpur Narikel Bagan Mosque',
    'Narikal Bagan Boro Jame Masjid and Madrasha Complex',
    'Dhalpur Jakerin Jame Mosque',
    'Sutikhal Baytul Momen Jame Masjid',
  ],
  Dhanmondi: [
    'Baitul Aman Jame Masjid',
    'Masjid-ut-Taqwa',
    'Dhanmondi Eidgah Jame Masjid',
    'Sobhanbagh Jame Masjid',
    'Kalabagan Jame Masjid',
    'Green Road Jame Masjid',
    'Dhanmondi 32 Jame Masjid',
    'Lake Circus / Kalabagan Staff Quarter Jame Masjid',
  ],
  Gulshan: [
    'Gulshan Central Mosque',
    'Gulshan Society Jame Masjid',
    'Gulshan 1 Jame Masjid',
    'Niketan Society Jame Masjid',
    'Banani Central Jame Masjid',
    'Baridhara Central Jame Masjid',
    'Shahjadpur Jame Masjid',
  ],
  Kakrail: [
    'Kakrail Markaz Masjid',
    'Kakrail Circuit House Jame Masjid',
    'Shantinagar Jame Masjid',
    'Siddheshwari Jame Masjid',
    'Bailey Road Jame Masjid',
    'Malibagh Jame Masjid',
  ],
  Mirpur: [
    'Mirpur 10 Central Jame Masjid',
    'Shah Ali Shrine Mosque',
    'Mirpur 11 Central Jame Masjid',
    'Mirpur 12 Central Jame Masjid',
    'Mirpur 14 Central Jame Masjid',
    'Mirpur DOHS Central Jame Masjid',
    'Pallabi Central Jame Masjid',
    'Kazipara Jame Masjid',
    'Shewrapara Central Jame Masjid',
    'Agargaon Jame Masjid',
    'Section 6 Central Jame Masjid',
    'Section 2 Central Jame Masjid',
  ],
  Mohammadpur: [
    'Sat Gambuj Mosque',
    'Lalmatia Block D Jame Masjid',
    'Lalmatia Block C / A Jame Masjid',
    'Mohammadpur Town Hall Jame Masjid',
    'Tajmahal Road Jame Masjid',
    'Noorjahan Road Jame Masjid',
    'Asad Avenue Jame Masjid',
    'Shia Mosque',
    'Bosila Central Jame Masjid',
    'Adabor Central Jame Masjid',
    'Geneva Camp Jame Masjid',
  ],
  'Old Dhaka': [
    'Tara Masjid',
    'Chawk Bazar Shahi Mosque',
    'Khan Mohammad Mridha Mosque',
    'Lalbagh Fort Mosque',
    'Musa Khan Mosque',
    'Sitara Begum Mosque',
    'Binat Bibi Mosque',
    'Kartalab Khan Mosque',
    'Azimpur Dayera Sharif Jame Masjid',
    'Babubazar Jame Masjid',
    'Nayabazar Jame Masjid',
    'Wari Central Jame Masjid',
  ],
  Paltan: [
    'Baitul Mukarram National Mosque',
    'Paltan Central Jame Masjid',
    'Naya Paltan Jame Masjid',
    'Purana Paltan Jame Masjid',
    'Segunbagicha Jame Masjid',
    'Motijheel Central Jame Masjid',
    'Dilkusha Jame Masjid',
    'Bijoynagar Jame Masjid',
  ],
  Shahbagh: [
    'Dhaka University Central Mosque',
    'Shahbagh Jame Masjid',
    'Aziz Supermarket Jame Masjid',
    'Katabon Central Jame Masjid',
    'Hatirpool Jame Masjid',
    'Nilkhet Jame Masjid',
    'Ramna Park / High Court Mazar Mosque',
    'Elephant Road Jame Masjid',
  ],
  Uttara: [
    'Uttara Sector 1 Jame Masjid',
    'Uttara Sector 3 Central Jame Masjid',
    'Uttara Sector 4 Central Jame Masjid',
    'Uttara Sector 6 Central Jame Masjid',
    'Uttara Sector 7 Central Jame Masjid',
    'Uttara Sector 10 Central Jame Masjid',
    'Uttara Sector 11 Central Jame Masjid',
    'Uttara Sector 13 Central Jame Masjid',
    'Uttara Sector 14 Central Jame Masjid',
    'Uttara Azampur Jame Masjid',
    'Uttara Diabari Jame Masjid',
    'Abdullahpur Jame Masjid',
  ],
};

export function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Number((2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
}
