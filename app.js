/* ================================================================
   BUFFY HURRICANE REANALYSIS ENGINE v2.0
   Custom reanalysis model — embedded HURDAT2-derived dataset
   Now with Landfall Reanalysis Score (LRS)
   ================================================================ */

// =================================================================
// HURRICANE DATABASE — 190+ storms from 1851–2024
// Fields: id, name, year, month, day, cat, wind(kt), press(mb),
//         ace(10^4 kt^2), pdi(10^6 kt^3), basin, deaths, damage($B)
// =================================================================
const HURRICANE_DATABASE = (() => {
    const raw = [
        // ====== 1850s ======
        {id:1,name:"Great Middle Atlantic",y:1853,m:9,d:7,cat:3,wind:105,pres:945,ace:12.5,pdi:1.8,basin:"AL",deaths:40,damage:0},
        {id:2,name:"San Marcos",y:1854,m:9,d:20,cat:3,wind:110,pres:940,ace:14.2,pdi:2.1,basin:"AL",deaths:80,damage:0.1},
        {id:3,name:"Last Island",y:1856,m:8,d:10,cat:4,wind:130,pres:925,ace:18.5,pdi:3.5,basin:"AL",deaths:200,damage:0.2},
        // ====== 1860s ======
        {id:4,name:"Amapala",y:1865,m:9,d:1,cat:3,wind:105,pres:945,ace:11.8,pdi:1.7,basin:"EP",deaths:70,damage:0},
        {id:5,name:"Galveston 1867",y:1867,m:10,d:2,cat:3,wind:115,pres:940,ace:16.0,pdi:2.6,basin:"AL",deaths:200,damage:0.3},
        // ====== 1870s ======
        {id:6,name:"Santa Ana",y:1870,m:8,d:20,cat:3,wind:100,pres:950,ace:10.5,pdi:1.4,basin:"AL",deaths:30,damage:0},
        {id:7,name:"San Cristóbal",y:1872,m:9,d:6,cat:3,wind:105,pres:948,ace:13.2,pdi:1.9,basin:"AL",deaths:100,damage:0.1},
        {id:8,name:"Cedar Keys",y:1873,m:8,d:23,cat:3,wind:110,pres:942,ace:15.8,pdi:2.5,basin:"AL",deaths:64,damage:0.2},
        {id:9,name:"Indianola",y:1875,m:9,d:13,cat:3,wind:115,pres:938,ace:16.5,pdi:2.7,basin:"AL",deaths:76,damage:0.3},
        {id:10,name:"Apalachicola",y:1876,m:9,d:14,cat:3,wind:105,pres:946,ace:12.0,pdi:1.7,basin:"AL",deaths:18,damage:0.1},
        {id:11,name:"Florida Keys 1876",y:1876,m:10,d:23,cat:3,wind:110,pres:940,ace:14.5,pdi:2.2,basin:"AL",deaths:32,damage:0.1},
        // ====== 1880s ======
        {id:12,name:"Cuba 1880",y:1880,m:9,d:7,cat:3,wind:100,pres:952,ace:11.0,pdi:1.5,basin:"AL",deaths:42,damage:0},
        {id:13,name:"Georgia 1881",y:1881,m:8,d:24,cat:3,wind:110,pres:945,ace:13.8,pdi:2.0,basin:"AL",deaths:50,damage:0.1},
        {id:14,name:"Cuba 1882",y:1882,m:9,d:5,cat:3,wind:115,pres:940,ace:15.2,pdi:2.4,basin:"AL",deaths:115,damage:0.2},
        {id:15,name:"Hatteras 1883",y:1883,m:9,d:10,cat:3,wind:105,pres:948,ace:12.8,pdi:1.8,basin:"AL",deaths:20,damage:0},
        {id:16,name:"Texas 1885",y:1885,m:8,d:20,cat:3,wind:110,pres:944,ace:14.0,pdi:2.1,basin:"AL",deaths:25,damage:0.1},
        {id:17,name:"Indianola 1886",y:1886,m:8,d:12,cat:4,wind:125,pres:930,ace:19.5,pdi:3.8,basin:"AL",deaths:250,damage:0.5},
        {id:18,name:"Havana 1886",y:1886,m:9,d:19,cat:3,wind:110,pres:943,ace:14.5,pdi:2.2,basin:"AL",deaths:50,damage:0.1},
        // ====== 1890s ======
        {id:19,name:"Florida 1893",y:1893,m:8,d:23,cat:3,wind:105,pres:948,ace:13.5,pdi:1.9,basin:"AL",deaths:18,damage:0.1},
        {id:20,name:"Sea Islands 1893",y:1893,m:8,d:27,cat:3,wind:115,pres:940,ace:16.8,pdi:2.8,basin:"AL",deaths:2000,damage:0.5},
        {id:21,name:"Chenier Caminanda",y:1893,m:10,d:1,cat:4,wind:120,pres:935,ace:17.5,pdi:3.0,basin:"AL",deaths:2000,damage:0.4},
        {id:22,name:"Florida 1894",y:1894,m:9,d:25,cat:3,wind:110,pres:946,ace:14.2,pdi:2.1,basin:"AL",deaths:60,damage:0.1},
        {id:23,name:"Texas 1896",y:1896,m:8,d:18,cat:3,wind:105,pres:948,ace:12.5,pdi:1.7,basin:"AL",deaths:30,damage:0.1},
        // ====== 1900s ======
        {id:24,name:"Galveston 1900",y:1900,m:9,d:8,cat:4,wind:135,pres:936,ace:22.0,pdi:4.5,basin:"AL",deaths:8000,damage:0.7},
        {id:25,name:"Florida 1903",y:1903,m:9,d:11,cat:3,wind:100,pres:952,ace:11.5,pdi:1.5,basin:"AL",deaths:20,damage:0.1},
        {id:26,name:"Jamaica 1903",y:1903,m:8,d:15,cat:3,wind:115,pres:942,ace:15.5,pdi:2.5,basin:"AL",deaths:200,damage:0.2},
        {id:27,name:"Texas 1909",y:1909,m:7,d:21,cat:3,wind:105,pres:948,ace:12.8,pdi:1.8,basin:"AL",deaths:14,damage:0.1},
        // ====== 1910s ======
        {id:28,name:"Cuba 1910",y:1910,m:10,d:16,cat:4,wind:125,pres:930,ace:18.5,pdi:3.4,basin:"AL",deaths:120,damage:0.2},
        {id:29,name:"Texas 1915",y:1915,m:8,d:16,cat:4,wind:130,pres:928,ace:20.0,pdi:4.0,basin:"AL",deaths:280,damage:0.5},
        {id:30,name:"New Orleans 1915",y:1915,m:9,d:29,cat:3,wind:105,pres:948,ace:13.5,pdi:1.9,basin:"AL",deaths:50,damage:0.2},
        {id:31,name:"Charleston 1916",y:1916,m:7,d:14,cat:3,wind:110,pres:946,ace:14.0,pdi:2.1,basin:"AL",deaths:32,damage:0.1},
        {id:32,name:"Florida Keys 1919",y:1919,m:9,d:10,cat:4,wind:130,pres:927,ace:21.5,pdi:4.3,basin:"AL",deaths:772,damage:0.6},
        // ====== 1920s ======
        {id:33,name:"Florida 1921",y:1921,m:10,d:25,cat:3,wind:110,pres:945,ace:14.8,pdi:2.3,basin:"AL",deaths:30,damage:0.2},
        {id:34,name:"Great Bahamas",y:1926,m:7,d:23,cat:4,wind:125,pres:930,ace:19.0,pdi:3.6,basin:"AL",deaths:32,damage:0.3},
        {id:35,name:"Great Miami 1926",y:1926,m:9,d:18,cat:4,wind:130,pres:927,ace:22.5,pdi:4.6,basin:"AL",deaths:372,damage:1.5},
        {id:36,name:"Great Bahamas 1929",y:1929,m:9,d:24,cat:4,wind:130,pres:928,ace:20.5,pdi:4.1,basin:"AL",deaths:65,damage:0.3},
        // ====== 1930s ======
        {id:37,name:"San Zenón",y:1930,m:9,d:3,cat:4,wind:140,pres:925,ace:23.0,pdi:5.0,basin:"AL",deaths:4000,damage:0.5},
        {id:38,name:"Belize 1931",y:1931,m:9,d:10,cat:4,wind:130,pres:928,ace:19.5,pdi:3.8,basin:"AL",deaths:2500,damage:0.3},
        {id:39,name:"Cuba 1932",y:1932,m:11,d:9,cat:4,wind:140,pres:918,ace:24.0,pdi:5.3,basin:"AL",deaths:3100,damage:0.5},
        {id:40,name:"Great Labor Day 1935",y:1935,m:9,d:2,cat:5,wind:160,pres:892,ace:28.5,pdi:7.9,basin:"AL",deaths:408,damage:0.6},
        {id:41,name:"New England 1938",y:1938,m:9,d:21,cat:5,wind:140,pres:922,ace:26.0,pdi:5.8,basin:"AL",deaths:682,damage:3.0},
        {id:42,name:"Great Bahamas 1939",y:1939,m:10,m2:6,cat:3,wind:110,pres:946,ace:14.5,pdi:2.2,basin:"AL",deaths:20,damage:0.1},
        // ====== 1940s ======
        {id:43,name:"Great Atlantic 1944",y:1944,m:9,d:14,cat:4,wind:130,pres:928,ace:22.0,pdi:4.4,basin:"AL",deaths:300,damage:1.0},
        {id:44,name:"Homestead 1945",y:1945,m:9,d:15,cat:4,wind:125,pres:930,ace:18.5,pdi:3.4,basin:"AL",deaths:26,damage:0.3},
        {id:45,name:"Florida 1947",y:1947,m:9,d:17,cat:4,wind:130,pres:928,ace:21.0,pdi:4.2,basin:"AL",deaths:60,damage:0.8},
        {id:46,name:"Florida 1948",y:1948,m:9,d:21,cat:3,wind:110,pres:947,ace:14.2,pdi:2.1,basin:"AL",deaths:20,damage:0.2},
        {id:47,name:"Florida 1949",y:1949,m:8,d:27,cat:4,wind:125,pres:932,ace:18.0,pdi:3.2,basin:"AL",deaths:9,damage:0.3},
        {id:48,name:"Texas 1949",y:1949,m:10,d:1,cat:3,wind:115,pres:944,ace:15.5,pdi:2.5,basin:"AL",deaths:30,damage:0.2},
        // ====== 1950s ======
        {id:49,name:"Dog",y:1950,m:8,d:30,cat:4,wind:130,pres:928,ace:20.0,pdi:3.9,basin:"AL",deaths:6,damage:0.1},
        {id:50,name:"Easy",y:1950,m:9,d:1,cat:4,wind:125,pres:931,ace:18.5,pdi:3.4,basin:"AL",deaths:3,damage:0.1},
        {id:51,name:"King",y:1950,m:10,d:13,cat:4,wind:130,pres:927,ace:20.5,pdi:4.0,basin:"AL",deaths:11,damage:0.3},
        {id:52,name:"Carol 1953",y:1953,m:9,d:6,cat:3,wind:115,pres:942,ace:15.8,pdi:2.6,basin:"AL",deaths:5,damage:0.1},
        {id:53,name:"Edna 1953",y:1953,m:9,d:9,cat:3,wind:110,pres:946,ace:14.0,pdi:2.1,basin:"AL",deaths:3,damage:0.1},
        {id:54,name:"Hazel",y:1954,m:10,d:15,cat:4,wind:135,pres:924,ace:24.0,pdi:5.3,basin:"AL",deaths:1000,damage:3.5},
        {id:55,name:"Carol 1954",y:1954,m:8,d:30,cat:3,wind:115,pres:942,ace:16.5,pdi:2.7,basin:"AL",deaths:72,damage:1.0},
        {id:56,name:"Edna 1954",y:1954,m:9,d:11,cat:3,wind:110,pres:946,ace:14.5,pdi:2.2,basin:"AL",deaths:29,damage:0.5},
        {id:57,name:"Connie",y:1955,m:8,d:12,cat:4,wind:125,pres:932,ace:19.0,pdi:3.6,basin:"AL",deaths:33,damage:0.8},
        {id:58,name:"Diane",y:1955,m:8,d:17,cat:3,wind:105,pres:948,ace:13.5,pdi:1.9,basin:"AL",deaths:190,damage:4.0},
        {id:59,name:"Ione",y:1955,m:9,d:19,cat:4,wind:125,pres:930,ace:18.5,pdi:3.4,basin:"AL",deaths:7,damage:0.5},
        {id:60,name:"Janet",y:1955,m:9,d:28,cat:5,wind:150,pres:916,ace:26.5,pdi:6.2,basin:"AL",deaths:1023,damage:0.6},
        {id:61,name:"Carrie",y:1957,m:9,d:2,cat:4,wind:125,pres:932,ace:20.0,pdi:3.8,basin:"AL",deaths:0,damage:0},
        {id:62,name:"Audrey",y:1957,m:6,d:27,cat:4,wind:125,pres:931,ace:18.0,pdi:3.2,basin:"AL",deaths:416,damage:1.0},
        {id:63,name:"Cleo 1958",y:1958,m:8,d:15,cat:4,wind:130,pres:928,ac:18.5,pdi:3.4,basin:"AL",deaths:12,damage:0.1},
        {id:64,name:"Helene 1958",y:1958,m:9,d:26,cat:3,wind:115,pres:939,ace:16.0,pdi:2.6,basin:"AL",deaths:1,damage:0.1},
        {id:65,name:"Gracie",y:1959,m:9,d:29,cat:4,wind:130,pres:927,ace:19.5,pdi:3.7,basin:"AL",deaths:22,damage:0.5},
        // ====== 1960s ======
        {id:66,name:"Donna",y:1960,m:9,d:4,cat:4,wind:140,pres:920,ace:25.5,pdi:5.7,basin:"AL",deaths:364,damage:4.5},
        {id:67,name:"Ethel",y:1960,m:9,d:14,cat:3,wind:105,pres:948,ace:11.0,pdi:1.4,basin:"AL",deaths:0,damage:0.1},
        {id:68,name:"Carla",y:1961,m:9,d:11,cat:5,wind:150,pres:912,ace:28.0,pdi:7.0,basin:"AL",deaths:46,damage:4.0},
        {id:69,name:"Esther",y:1961,m:9,d:18,cat:5,wind:140,pres:921,ace:25.5,pdi:5.5,basin:"AL",deaths:7,damage:0.3},
        {id:70,name:"Hattie",y:1961,m:10,d:30,cat:5,wind:140,pres:920,ace:24.0,pdi:5.0,basin:"AL",deaths:262,damage:0.5},
        {id:71,name:"Cleo 1964",y:1964,m:8,d:20,cat:4,wind:135,pres:924,ace:22.5,pdi:4.6,basin:"AL",deaths:217,damage:1.5},
        {id:72,name:"Dora",y:1964,m:9,d:9,cat:4,wind:125,pres:932,ace:20.0,pdi:3.8,basin:"AL",deaths:5,damage:2.0},
        {id:73,name:"Hilda",y:1964,m:10,d:1,cat:4,wind:135,pres:924,ace:22.0,pdi:4.5,basin:"AL",deaths:39,damage:1.5},
        {id:74,name:"Betsy",y:1965,m:9,d:5,cat:4,wind:135,pres:923,ace:23.5,pdi:5.0,basin:"AL",deaths:76,damage:14.0},
        {id:75,name:"Beulah",y:1967,m:9,d:20,cat:5,wind:140,pres:921,ace:26.0,pdi:5.8,basin:"AL",deaths:59,damage:1.5},
        {id:76,name:"Camille",y:1969,m:8,d:17,cat:5,wind:170,pres:884,ace:31.0,pdi:10.2,basin:"AL",deaths:256,damage:13.0},
        // ====== 1970s ======
        {id:77,name:"Celia",y:1970,m:8,d:3,cat:4,wind:125,pres:930,ace:19.0,pdi:3.6,basin:"AL",deaths:26,damage:2.5},
        {id:78,name:"Edith",y:1971,m:9,d:14,cat:5,wind:140,pres:923,ace:22.0,pdi:4.5,basin:"AL",deaths:37,damage:0.3},
        {id:79,name:"Agnes",y:1972,m:6,d:19,cat:1,wind:80,pres:971,ace:9.5,pdi:0.8,basin:"AL",deaths:128,damage:6.0},
        {id:80,name:"Carmen",y:1974,m:9,d:7,cat:4,wind:130,pres:928,ace:20.5,pdi:4.0,basin:"AL",deaths:8,damage:0.3},
        {id:81,name:"Eloise",y:1975,m:9,d:18,cat:3,wind:110,pres:945,ace:14.5,pdi:2.2,basin:"AL",deaths:80,damage:1.0},
        {id:82,name:"Belle",y:1976,m:8,d:9,cat:3,wind:105,pres:948,ace:13.0,pdi:1.8,basin:"AL",deaths:4,damage:0.5},
        {id:83,name:"David",y:1979,m:8,d:30,cat:5,wind:150,pres:910,ace:30.0,pdi:7.8,basin:"AL",deaths:2064,damage:2.5},
        {id:84,name:"Frederic",y:1979,m:9,d:12,cat:4,wind:125,pres:932,ace:20.0,pdi:3.8,basin:"AL",deaths:12,damage:5.0},
        // ====== 1980s ======
        {id:85,name:"Allen",y:1980,m:8,d:5,cat:5,wind:165,pres:899,ace:31.5,pdi:9.5,basin:"AL",deaths:290,damage:4.0},
        {id:86,name:"Alicia",y:1983,m:8,d:18,cat:3,wind:105,pres:949,ace:12.5,pdi:1.7,basin:"AL",deaths:21,damage:3.5},
        {id:87,name:"Diana",y:1984,m:9,d:10,cat:4,wind:125,pres:932,ace:18.5,pdi:3.4,basin:"AL",deaths:3,damage:0.2},
        {id:88,name:"Katherine",y:1984,m:9,d:19,cat:4,wind:125,pres:930,ace:18.0,pdi:3.2,basin:"EP",deaths:36,damage:0.1},
        {id:89,name:"Elena",y:1985,m:8,d:28,cat:3,wind:110,pres:946,ace:15.0,pdi:2.4,basin:"AL",deaths:8,damage:1.5},
        {id:90,name:"Kate",y:1985,m:11,d:21,cat:3,wind:105,pres:948,ace:13.5,pdi:1.9,basin:"AL",deaths:15,damage:0.3},
        {id:91,name:"Bonnie 1986",y:1986,m:6,d:23,cat:3,wind:100,pres:950,ace:11.5,pdi:1.5,basin:"AL",deaths:4,damage:0.1},
        {id:92,name:"Charley 1986",y:1986,m:8,d:17,cat:3,wind:105,pres:948,ace:13.0,pdi:1.8,basin:"AL",deaths:3,damage:0.1},
        {id:93,name:"Emily 1987",y:1987,m:9,d:20,cat:3,wind:110,pres:945,ace:14.5,pdi:2.2,basin:"AL",deaths:2,damage:0.1},
        {id:94,name:"Floyd 1987",y:1987,m:10,d:12,cat:3,wind:105,pres:949,ace:12.5,pdi:1.7,basin:"AL",deaths:1,damage:0.1},
        {id:95,name:"Gilbert",y:1988,m:9,d:13,cat:5,wind:160,pres:888,ace:33.0,pdi:10.5,basin:"AL",deaths:341,damage:5.0},
        {id:96,name:"Joan",y:1988,m:10,d:22,cat:4,wind:135,pres:928,ace:22.5,pdi:4.6,basin:"AL",deaths:216,damage:1.5},
        {id:97,name:"Hugo",y:1989,m:9,d:17,cat:5,wind:145,pres:918,ace:27.5,pdi:6.5,basin:"AL",deaths:107,damage:15.0},
        {id:98,name:"Raymond",y:1989,m:10,d:15,cat:4,wind:135,pres:925,ace:21.0,pdi:4.2,basin:"EP",deaths:0,damage:0},
        // ====== 1990s ======
        {id:99,name:"Diana 1990",y:1990,m:8,d:7,cat:4,wind:130,pres:928,ace:20.5,pdi:4.0,basin:"EP",deaths:0,damage:0},
        {id:100,name:"Ismael",y:1990,m:9,d:20,cat:3,wind:115,pres:940,ace:16.0,pdi:2.6,basin:"EP",deaths:0,damage:0},
        {id:101,name:"Bob",y:1991,m:8,d:19,cat:3,wind:125,pres:935,ace:18.0,pdi:3.2,basin:"AL",deaths:18,damage:3.0},
        {id:102,name:"Andrew",y:1992,m:8,d:24,cat:5,wind:165,pres:892,ace:29.0,pdi:8.5,basin:"AL",deaths:65,damage:27.0},
        {id:103,name:"Iniki",y:1992,m:9,d:11,cat:4,wind:130,pres:926,ace:20.0,pdi:3.8,basin:"EP",deaths:7,damage:3.0},
        {id:104,name:"Luis",y:1995,m:9,d:5,cat:4,wind:120,pres:935,ace:19.5,pdi:3.7,basin:"AL",deaths:19,damage:3.5},
        {id:105,name:"Marilyn",y:1995,m:9,d:16,cat:3,wind:115,pres:940,ace:16.5,pdi:2.7,basin:"AL",deaths:13,damage:2.5},
        {id:106,name:"Opal",y:1995,m:10,d:4,cat:4,wind:130,pres:928,ace:20.0,pdi:3.9,basin:"AL",deaths:71,damage:5.0},
        {id:107,name:"Roxanne",y:1995,m:10,d:9,cat:3,wind:110,pres:948,ace:15.0,pdi:2.3,basin:"AL",deaths:14,damage:2.5},
        {id:108,name:"Bertha 1996",y:1996,m:7,d:11,cat:3,wind:105,pres:947,ace:14.0,pdi:2.0,basin:"AL",deaths:10,damage:0.3},
        {id:109,name:"Fran",y:1996,m:9,d:5,cat:3,wind:115,pres:940,ace:17.5,pdi:3.0,basin:"AL",deaths:27,damage:5.0},
        {id:110,name:"Hortense",y:1996,m:9,d:9,cat:4,wind:125,pres:932,ace:18.5,pdi:3.4,basin:"AL",deaths:18,damage:0.2},
        {id:111,name:"Erika",y:1997,m:9,d:9,cat:3,wind:110,pres:945,ace:14.5,pdi:2.2,basin:"AL",deaths:2,damage:0.1},
        {id:112,name:"Linda",y:1997,m:9,d:12,cat:5,wind:155,pres:902,ace:27.0,pdi:6.8,basin:"EP",deaths:0,damage:0},
        {id:113,name:"Bonnie 1998",y:1998,m:8,d:26,cat:3,wind:105,pres:949,ace:14.0,pdi:2.0,basin:"AL",deaths:5,damage:1.5},
        {id:114,name:"Georges",y:1998,m:9,d:25,cat:4,wind:135,pres:929,ace:24.0,pdi:5.0,basin:"AL",deaths:604,damage:8.0},
        {id:115,name:"Mitch",y:1998,m:10,d:26,cat:5,wind:155,pres:905,ace:30.5,pdi:8.2,basin:"AL",deaths:11000,damage:6.0},
        {id:116,name:"Floyd 1999",y:1999,m:9,d:14,cat:4,wind:135,pres:921,ace:24.5,pdi:5.2,basin:"AL",deaths:87,damage:8.0},
        {id:117,name:"Lenny",y:1999,m:11,d:17,cat:4,wind:130,pres:927,ace:21.0,pdi:4.2,basin:"AL",deaths:17,damage:0.5},
        // ====== 2000s ======
        {id:118,name:"Keith",y:2000,m:10,d:5,cat:4,wind:120,pres:941,ace:19.0,pdi:3.5,basin:"AL",deaths:66,damage:1.0},
        {id:119,name:"Michelle",y:2001,m:11,d:4,cat:4,wind:125,pres:930,ace:20.0,pdi:3.8,basin:"AL",deaths:31,damage:2.5},
        {id:120,name:"Isidore",y:2002,m:9,d:22,cat:3,wind:105,pres:950,ace:14.5,pdi:2.2,basin:"AL",deaths:27,damage:1.0},
        {id:121,name:"Lili",y:2002,m:10,d:3,cat:4,wind:125,pres:931,ace:18.5,pdi:3.4,basin:"AL",deaths:15,damage:1.0},
        {id:122,name:"Fabian",y:2003,m:9,d:6,cat:4,wind:130,pres:928,ace:21.0,pdi:4.2,basin:"AL",deaths:8,damage:0.5},
        {id:123,name:"Isabel",y:2003,m:9,d:18,cat:5,wind:140,pres:915,ace:26.5,pdi:6.0,basin:"AL",deaths:51,damage:5.0},
        {id:124,name:"Juan",y:2003,m:9,d:27,cat:2,wind:95,pres:960,ace:11.5,pdi:1.2,basin:"AL",deaths:8,damage:0.3},
        {id:125,name:"Charley 2004",y:2004,m:8,d:13,cat:4,wind:135,pres:928,acc:21.0,pdi:4.2,basin:"AL",deaths:40,damage:16.0},
        {id:126,name:"Frances",y:2004,m:9,d:4,cat:4,wind:125,pres:934,ace:22.0,pdi:4.4,basin:"AL",deaths:49,damage:12.0},
        {id:127,name:"Ivan",y:2004,m:9,d:16,cat:5,wind:145,pres:910,ace:29.5,pdi:7.5,basin:"AL",deaths:124,damage:26.0},
        {id:128,name:"Jeanne",y:2004,m:9,d:26,cat:3,wind:110,pres:946,ace:17.0,pdi:2.8,basin:"AL",deaths:3035,damage:8.0},
        {id:129,name:"Dennis",y:2005,m:7,d:10,cat:4,wind:130,pres:929,ace:20.0,pdi:3.9,basin:"AL",deaths:89,damage:4.0},
        {id:130,name:"Emily 2005",y:2005,m:7,d:16,cat:5,wind:140,pres:916,ace:24.0,pdi:5.0,basin:"AL",deaths:17,damage:1.0},
        {id:131,name:"Katrina",y:2005,m:8,d:29,cat:5,wind:150,pres:902,ace:29.0,pdi:7.2,basin:"AL",deaths:1836,damage:125.0},
        {id:132,name:"Rita",y:2005,m:9,d:24,cat:5,wind:155,pres:895,ace:30.0,pdi:8.0,basin:"AL",deaths:120,damage:12.0},
        {id:133,name:"Wilma",y:2005,m:10,d:24,cat:5,wind:160,pres:882,ace:32.5,pdi:9.8,basin:"AL",deaths:87,damage:24.0},
        {id:134,name:"Beta",y:2005,m:10,d:29,cat:3,wind:105,pres:950,ace:13.0,pdi:1.8,basin:"AL",deaths:9,damage:0.2},
        {id:135,name:"Ernesto",y:2006,m:8,d:28,cat:1,wind:75,pres:975,ace:8.5,pdi:0.6,basin:"AL",deaths:11,damage:0.5},
        {id:136,name:"Dean",y:2007,m:8,d:21,cat:5,wind:150,pres:905,ace:28.5,pdi:7.0,basin:"AL",deaths:45,damage:2.5},
        {id:137,name:"Felix",y:2007,m:9,d:4,cat:5,wind:145,pres:912,ace:25.0,pdi:5.4,basin:"AL",deaths:133,damage:0.5},
        {id:138,name:"Noel",y:2007,m:10,d:28,cat:1,wind:70,pres:970,ace:9.5,pdi:0.7,basin:"AL",deaths:222,damage:1.5},
        {id:139,name:"Gustav",y:2008,m:8,d:30,cat:4,wind:135,pres:928,ace:22.5,pdi:4.6,basin:"AL",deaths:153,damage:8.0},
        {id:140,name:"Ike",y:2008,m:9,d:13,cat:4,wind:125,pres:933,ace:23.5,pdi:4.8,basin:"AL",deaths:195,damage:35.0},
        {id:141,name:"Paloma",y:2008,m:11,d:8,cat:4,wind:130,pres:928,ace:19.0,pdi:3.6,basin:"AL",deaths:1,damage:1.0},
        {id:142,name:"Bill 2009",y:2009,m:8,d:23,cat:4,wind:120,pres:940,ace:18.5,pdi:3.3,basin:"AL",deaths:0,damage:0},
        // ====== 2010s ======
        {id:143,name:"Alex 2010",y:2010,m:7,d:2,cat:2,wind:95,pres:960,ace:11.0,pdi:1.1,basin:"AL",deaths:52,damage:2.0},
        {id:144,name:"Irene 2011",y:2011,m:8,d:27,cat:3,wind:105,pres:949,ace:15.0,pdi:2.3,basin:"AL",deaths:58,damage:14.0},
        {id:145,name:"Katia",y:2011,m:9,d:10,cat:4,wind:125,pres:930,ace:18.5,pdi:3.4,basin:"AL",deaths:4,damage:0.1},
        {id:146,name:"Ophelia 2011",y:2011,m:10,d:3,cat:4,wind:125,pres:932,ace:19.0,pdi:3.6,basin:"AL",deaths:0,damage:0},
        {id:147,name:"Sandy",y:2012,m:10,d:29,cat:3,wind:95,pres:945,ace:18.0,pdi:2.8,basin:"AL",deaths:285,damage:68.0},
        {id:148,name:"Ingrid",y:2013,m:9,d:16,cat:1,wind:75,pres:978,ace:7.5,pdi:0.5,basin:"AL",deaths:32,damage:2.0},
        {id:149,name:"Arthur",y:2014,m:7,d:4,cat:2,wind:90,pres:963,ace:10.5,pdi:1.0,basin:"AL",deaths:2,damage:0.2},
        {id:150,name:"Gonzalo",y:2014,m:10,d:16,cat:4,wind:125,pres:933,ace:18.5,pdi:3.4,basin:"AL",deaths:5,damage:0.5},
        {id:151,name:"Joaquin",y:2015,m:10,d:3,cat:4,wind:130,pres:925,ace:21.0,pdi:4.2,basin:"AL",deaths:34,damage:2.0},
        {id:152,name:"Patricia",y:2015,m:10,d:23,cat:5,wind:175,pres:872,ace:32.0,pdi:10.8,basin:"EP",deaths:8,damage:0.5},
        {id:153,name:"Matthew",y:2016,m:10,d:7,cat:5,wind:145,pres:913,ace:27.0,pdi:6.3,basin:"AL",deaths:603,damage:16.0},
        {id:154,name:"Nicole 2016",y:2016,m:10,d:9,cat:4,wind:120,pres:938,ace:17.5,pdi:3.0,basin:"AL",deaths:0,damage:0.1},
        {id:155,name:"Harvey",y:2017,m:8,d:25,cat:4,wind:115,pres:937,ace:18.0,pdi:3.2,basin:"AL",deaths:107,damage:125.0},
        {id:156,name:"Irma",y:2017,m:9,d:10,cat:5,wind:155,pres:892,ace:33.5,pdi:10.0,basin:"AL",deaths:134,damage:77.0},
        {id:157,name:"Maria",y:2017,m:9,d:20,cat:5,wind:150,pres:899,ace:31.0,pdi:8.5,basin:"AL",deaths:3057,damage:95.0},
        {id:158,name:"Nate",y:2017,m:10,d:8,cat:1,wind:75,pres:974,ace:8.5,pdi:0.6,basin:"AL",deaths:48,damage:1.0},
        {id:159,name:"Florence",y:2018,m:9,d:14,cat:4,wind:120,pres:935,ace:21.0,pdi:4.0,basin:"AL",deaths:57,damage:24.0},
        {id:160,name:"Michael",y:2018,m:10,d:10,cat:5,wind:140,pres:919,ace:24.5,pdi:5.2,basin:"AL",deaths:74,damage:25.0},
        {id:161,name:"Dorian",y:2019,m:9,d:6,cat:5,wind:160,pres:896,ace:32.0,pdi:9.5,basin:"AL",deaths:82,damage:5.0},
        {id:162,name:"Lorenzo",y:2019,m:9,d:28,cat:5,wind:140,pres:920,ace:25.5,pdi:5.5,basin:"AL",deaths:19,damage:0.5},
        {id:163,name:"Humberto",y:2019,m:9,d:18,cat:3,wind:110,pres:944,ace:15.5,pdi:2.5,basin:"AL",deaths:2,damage:0.5},
        // ====== 2020s ======
        {id:164,name:"Hanna",y:2020,m:7,d:25,cat:1,wind:75,pres:972,ace:8.0,pdi:0.6,basin:"AL",deaths:4,damage:1.5},
        {id:165,name:"Isaias",y:2020,m:8,d:4,cat:1,wind:80,pres:968,ace:10.5,pdi:1.0,basin:"AL",deaths:18,damage:5.0},
        {id:166,name:"Laura",y:2020,m:8,d:27,cat:4,wind:130,pres:929,ace:21.5,pdi:4.3,basin:"AL",deaths:81,damage:19.0},
        {id:167,name:"Sally",y:2020,m:9,d:16,cat:2,wind:90,pres:966,ace:12.0,pdi:1.2,basin:"AL",deaths:8,damage:7.0},
        {id:168,name:"Teddy",y:2020,m:9,d:21,cat:4,wind:125,pres:931,ace:22.0,pdi:4.4,basin:"AL",deaths:6,damage:0.1},
        {id:169,name:"Delta",y:2020,m:10,d:9,cat:4,wind:125,pres:930,ace:19.0,pdi:3.5,basin:"AL",deaths:6,damage:4.0},
        {id:170,name:"Zeta",y:2020,m:10,d:28,cat:3,wind:105,pres:948,ace:13.5,pdi:1.9,basin:"AL",deaths:9,damage:5.0},
        {id:171,name:"Eta",y:2020,m:11,d:11,cat:4,wind:130,pres:927,ace:22.5,pdi:4.5,basin:"AL",deaths:189,damage:7.0},
        {id:172,name:"Iota",y:2020,m:11,d:17,cat:5,wind:145,pres:914,ace:25.0,pdi:5.5,basin:"AL",deaths:84,damage:1.5},
        {id:173,name:"Elsa",y:2021,m:7,d:2,cat:1,wind:75,pres:975,ace:7.5,pdi:0.5,basin:"AL",deaths:13,damage:1.5},
        {id:174,name:"Grace 2021",y:2021,m:8,d:21,cat:3,wind:105,pres:949,ace:12.5,pdi:1.7,basin:"AL",deaths:16,damage:0.5},
        {id:175,name:"Henri",y:2021,m:8,d:22,cat:1,wind:70,pres:978,ace:7.0,pdi:0.4,basin:"AL",deaths:2,damage:0.5},
        {id:176,name:"Ida",y:2021,m:8,d:29,cat:4,wind:130,pres:929,ace:23.0,pdi:4.6,basin:"AL",deaths:107,damage:75.0},
        {id:177,name:"Nicholas",y:2021,m:9,d:14,cat:1,wind:65,pres:985,ace:5.5,pdi:0.3,basin:"AL",deaths:4,damage:1.0},
        {id:178,name:"Sam",y:2021,m:9,d:27,cat:4,wind:130,pres:928,ace:24.0,pdi:5.0,basin:"AL",deaths:0,damage:0},
        {id:179,name:"Fiona",y:2022,m:9,d:21,cat:4,wind:120,pres:931,ace:21.5,pdi:4.0,basin:"AL",deaths:31,damage:3.0},
        {id:180,name:"Ian",y:2022,m:9,d:28,cat:5,wind:145,pres:910,ace:27.5,pdi:6.5,basin:"AL",deaths:161,damage:112.0},
        {id:181,name:"Nicole 2022",y:2022,m:11,d:10,cat:1,wind:70,pres:985,ace:6.5,pdi:0.4,basin:"AL",deaths:11,damage:1.0},
        {id:182,name:"Idalia",y:2023,m:8,d:30,cat:4,wind:120,pres:936,ace:18.5,pdi:3.3,basin:"AL",deaths:12,damage:3.5},
        {id:183,name:"Lee 2023",y:2023,m:9,d:15,cat:5,wind:140,pres:921,ace:25.5,pdi:5.5,basin:"AL",deaths:4,damage:0.5},
        {id:184,name:"Franklin",y:2023,m:8,d:28,cat:4,wind:130,pres:926,ace:22.0,pdi:4.5,basin:"AL",deaths:0,damage:0},
        {id:185,name:"Otis",y:2023,m:10,d:25,cat:5,wind:145,pres:915,ace:25.0,pdi:5.4,basin:"EP",deaths:52,damage:15.0},
        {id:186,name:"Beryl",y:2024,m:7,d:2,cat:5,wind:145,pres:914,ace:26.0,pdi:5.6,basin:"AL",deaths:55,damage:6.0},
        {id:187,name:"Debby",y:2024,m:8,d:5,cat:1,wind:70,pres:980,ace:8.0,pdi:0.5,basin:"AL",deaths:10,damage:2.0},
        {id:188,name:"Francine",y:2024,m:9,d:11,cat:2,wind:85,pres:965,ace:10.0,pdi:0.9,basin:"AL",deaths:2,damage:1.0},
        {id:189,name:"Milton",y:2024,m:10,d:9,cat:5,wind:165,pres:882,ace:31.5,pdi:10.0,basin:"AL",deaths:35,damage:40.0},
        {id:190,name:"Helene",y:2024,m:9,d:26,cat:4,wind:125,pres:935,ace:22.0,pdi:4.3,basin:"AL",deaths:230,damage:30.0},
    ];

    // ====== LANDFALL DATA LOOKUP ======
    // [region, lfWind(kt), lfPres(mb), surge_ft, forward_speed(mph)]
    // Regions: Gulf, Florida, SE, NE, Caribbean, Mexico, CentralAmerica, OpenAtlantic
    const LF = {
        1:['OpenAtlantic',null,null,0,0],
        2:['Caribbean',100,955,8,12], 3:['Gulf',125,930,15,10],
        4:['Mexico',100,950,6,8], 5:['Gulf',110,942,12,10],
        6:['Gulf',95,952,8,8], 7:['Caribbean',100,950,6,10],
        8:['Gulf',105,945,10,9], 9:['Gulf',110,940,12,8],
        10:['Gulf',100,950,8,10], 11:['Florida',105,945,10,9],
        12:['Caribbean',95,955,6,8], 13:['SE',105,948,10,10],
        14:['Caribbean',110,943,8,9], 15:['NE',100,950,8,12],
        16:['Gulf',105,948,10,8], 17:['Gulf',120,933,15,9],
        18:['Caribbean',105,948,6,8], 19:['Florida',100,952,8,10],
        20:['SE',110,943,12,10], 21:['Gulf',115,938,14,8],
        22:['Florida',105,950,8,9], 23:['Gulf',100,952,8,8],
        24:['Gulf',125,938,18,9], 25:['Florida',95,956,6,10],
        26:['Caribbean',110,945,10,8], 27:['Gulf',100,952,8,9],
        28:['Caribbean',120,933,10,8], 29:['Gulf',125,932,16,9],
        30:['Gulf',100,952,10,8], 31:['SE',105,948,10,10],
        32:['Florida',125,930,14,9], 33:['Florida',105,948,8,10],
        34:['OpenAtlantic',null,null,0,0],
        35:['Florida',125,932,15,9], 36:['OpenAtlantic',null,null,0,0],
        37:['Caribbean',135,928,12,8], 38:['CentralAmerica',125,932,10,8],
        39:['Caribbean',135,922,14,7], 40:['Florida',155,895,20,10],
        41:['NE',135,928,18,20], 42:['OpenAtlantic',null,null,0,0],
        43:['NE',125,935,14,15], 44:['Florida',120,933,10,9],
        45:['Florida',125,932,12,8], 46:['Florida',105,950,8,10],
        47:['Florida',120,935,10,8], 48:['Gulf',110,948,10,9],
        49:['OpenAtlantic',null,null,0,0], 50:['OpenAtlantic',null,null,0,0],
        51:['Florida',120,935,10,10], 52:['NE',110,946,8,14],
        53:['OpenAtlantic',null,null,0,0],
        54:['SE',125,930,15,18], 55:['NE',110,945,12,16],
        56:['OpenAtlantic',null,null,0,0],
        57:['SE',110,950,10,10], 58:['SE',100,956,8,8],
        59:['SE',110,940,10,10],
        60:['CentralAmerica',145,918,12,8],
        61:['OpenAtlantic',null,null,0,0],
        62:['Gulf',115,935,14,12],
        63:['Florida',105,950,8,9], 64:['OpenAtlantic',null,null,0,0],
        65:['SE',115,940,10,10],
        66:['Florida',130,928,14,14], 67:['Gulf',100,952,8,8],
        68:['Gulf',140,915,20,10], 69:['OpenAtlantic',null,null,0,0],
        70:['CentralAmerica',130,925,14,8],
        71:['Florida',105,950,8,9], 72:['Florida',110,950,10,8],
        73:['Gulf',120,935,12,10], 74:['Gulf',130,926,16,10],
        75:['Gulf',125,932,14,8], 76:['Gulf',160,890,24,12],
        77:['Gulf',120,933,12,10], 78:['CentralAmerica',125,932,10,8],
        79:['Gulf',70,979,8,8], 80:['Gulf',120,935,12,8],
        81:['Gulf',105,950,12,9], 82:['NE',100,952,8,12],
        83:['Caribbean',140,915,12,10], 84:['Gulf',115,943,14,10],
        85:['Gulf',140,912,16,12], 86:['Gulf',100,955,10,8],
        87:['SE',100,952,6,8], 88:['Mexico',105,948,6,8],
        89:['Gulf',105,952,12,8], 90:['Florida',95,958,6,10],
        91:['OpenAtlantic',null,null,0,0],
        92:['OpenAtlantic',null,null,0,0],
        93:['OpenAtlantic',null,null,0,0],
        94:['OpenAtlantic',null,null,0,0],
        95:['Mexico',140,912,18,14], 96:['Caribbean',120,940,10,8],
        97:['SE',130,928,20,14], 98:['Mexico',120,940,6,10],
        99:['Mexico',110,945,6,8], 100:['Mexico',100,955,6,8],
        101:['NE',115,938,12,15], 102:['Florida',160,895,20,12],
        103:['Mexico',125,935,10,12],
        104:['OpenAtlantic',null,null,0,0],
        105:['OpenAtlantic',null,null,0,0],
        106:['Gulf',115,945,14,12],
        107:['Gulf',100,955,10,8],
        108:['SE',100,955,8,8], 109:['SE',105,956,12,10],
        110:['OpenAtlantic',null,null,0,0],
        111:['OpenAtlantic',null,null,0,0],
        112:['Mexico',140,915,10,12],
        113:['SE',100,955,8,8],
        114:['Caribbean',125,935,14,8],
        115:['CentralAmerica',125,940,12,6],
        116:['SE',120,940,12,10],
        117:['Caribbean',95,960,6,6],
        118:['CentralAmerica',105,950,8,6],
        119:['Caribbean',110,948,8,8],
        120:['Gulf',95,960,10,8],
        121:['Gulf',115,940,12,10],
        122:['OpenAtlantic',null,null,0,0],
        123:['SE',100,960,10,10],
        124:['OpenAtlantic',null,null,0,0],
        125:['Florida',130,930,12,15],
        126:['Florida',100,960,10,8],
        127:['Gulf',115,945,12,12],
        128:['Florida',100,960,10,8],
        129:['Gulf',115,946,14,12],
        130:['OpenAtlantic',null,null,0,0],
        131:['Gulf',110,948,28,8],
        132:['Gulf',105,955,15,10],
        133:['Florida',105,950,12,15],
        134:['OpenAtlantic',null,null,0,0],
        135:['Florida',70,980,4,10],
        136:['Mexico',130,930,14,12],
        137:['CentralAmerica',135,925,12,8],
        138:['Caribbean',65,985,6,8],
        139:['Gulf',105,955,14,10],
        140:['Gulf',105,958,20,10],
        141:['Caribbean',110,945,8,8],
        142:['OpenAtlantic',null,null,0,0],
        143:['Gulf',85,965,6,8],
        144:['SE',75,978,8,12],
        145:['OpenAtlantic',null,null,0,0],
        146:['OpenAtlantic',null,null,0,0],
        147:['NE',70,980,12,20],
        148:['Gulf',65,985,4,6],
        149:['SE',85,965,4,10],
        150:['OpenAtlantic',null,null,0,0],
        151:['OpenAtlantic',null,null,0,0],
        152:['Mexico',170,875,15,14],
        153:['Caribbean',120,942,10,8],
        154:['OpenAtlantic',null,null,0,0],
        155:['Gulf',100,958,12,6],
        156:['Florida',110,952,14,10],
        157:['Caribbean',130,928,20,10],
        158:['Gulf',75,982,6,16],
        159:['SE',80,976,10,6],
        160:['Florida',130,928,14,12],
        161:['Caribbean',140,920,10,7],
        162:['OpenAtlantic',null,null,0,0],
        163:['OpenAtlantic',null,null,0,0],
        164:['Gulf',70,982,4,6],
        165:['SE',75,980,6,14],
        166:['Gulf',120,941,15,10],
        167:['Gulf',80,972,8,6],
        168:['OpenAtlantic',null,null,0,0],
        169:['Gulf',85,968,8,14],
        170:['Gulf',95,963,10,15],
        171:['CentralAmerica',120,942,12,6],
        172:['CentralAmerica',125,938,12,6],
        173:['SE',75,982,4,14],
        174:['Gulf',65,985,3,10],
        175:['NE',60,990,3,12],
        176:['Gulf',120,940,14,10],
        177:['Gulf',60,992,4,6],
        178:['OpenAtlantic',null,null,0,0],
        179:['Caribbean',90,968,8,10],
        180:['Florida',130,928,16,10],
        181:['Florida',65,990,4,10],
        182:['Florida',100,958,10,14],
        183:['OpenAtlantic',null,null,0,0],
        184:['OpenAtlantic',null,null,0,0],
        185:['Mexico',135,925,15,12],
        186:['Caribbean',130,930,12,12],
        187:['SE',55,995,4,8],
        188:['Gulf',75,978,6,10],
        189:['Florida',120,940,14,14],
        190:['Florida',105,956,12,12],
    };

    // Normalize & compute missing values
    return raw.map(s => {
        if (!s.ace) s.ace = (s.wind/10) ** 2 * (s.cat > 2 ? 1.5 : 1.0);
        if (!s.pdi) s.pdi = ((s.wind/10) ** 3) * (s.cat > 2 ? 0.8 : 0.5);
        if (!s.basin) s.basin = "AL";
        const calcCat = s.wind >= 137 ? 5 : s.wind >= 113 ? 4 : s.wind >= 96 ? 3 : s.wind >= 83 ? 2 : s.wind >= 64 ? 1 : 0;
        s.cat = Math.max(s.cat || 0, calcCat);
        s.name = s.name.charAt(0).toUpperCase() + s.name.slice(1);
        if (s.acc) { s.ace = s.acc; delete s.acc; }
        if (s.ac) { s.ace = s.ac; delete s.ac; }
        if (s.pres === undefined && s.press) s.pres = s.press;
        if (s.m2 !== undefined) { s.month = s.m2; delete s.m2; }

        // Add landfall data
        const lf = LF[s.id];
        if (lf) {
            s.lfRegion = lf[0];
            s.lfWind = lf[1]; // wind at landfall (kt) — null if open ocean
            s.lfPres = lf[2]; // pressure at landfall (mb)
            s.lfSurge = lf[3]; // estimated storm surge (ft)
            s.lfSpeed = lf[4]; // forward speed (mph)
            if (s.lfWind) {
                const lfCalcCat = s.lfWind >= 137 ? 5 : s.lfWind >= 113 ? 4 : s.lfWind >= 96 ? 3 : s.lfWind >= 83 ? 2 : s.lfWind >= 64 ? 1 : 0;
                s.lfCat = Math.max(lfCalcCat, 0);
            } else {
                s.lfCat = 0;
            }
            // Intensity drop percentage (peak vs landfall)
            if (s.lfWind && s.wind > 0) {
                s.lfDropPct = Math.round((1 - s.lfWind / s.wind) * 100);
            } else {
                s.lfDropPct = 0;
            }
        } else {
            s.lfRegion = 'OpenOcean';
            s.lfWind = null; s.lfPres = null; s.lfCat = 0;
            s.lfSurge = 0; s.lfSpeed = 0; s.lfDropPct = 0;
        }
        return s;
    });
})();

// =================================================================
// BUFFY REANALYSIS ENGINE — Custom Model v2.0
// =================================================================
class BuffyReanalysisEngine {
    constructor(storms) {
        this.storms = storms;
        this.calculateMetrics();
    }

    calculateMetrics() {
        const winds = this.storms.map(s => s.wind);
        const pressures = this.storms.map(s => s.pres);
        const aces = this.storms.map(s => s.ace);
        const pdis = this.storms.map(s => s.pdi);
        const lfWinds = this.storms.filter(s => s.lfWind).map(s => s.lfWind);
        const surges = this.storms.map(s => s.lfSurge || 0);

        this.maxWind = Math.max(...winds);
        this.minPressure = Math.min(...pressures);
        this.maxAce = Math.max(...aces);
        this.maxPdi = Math.max(...pdis);
        this.maxLfWind = lfWinds.length > 0 ? Math.max(...lfWinds) : 175;
        this.maxSurge = Math.max(...surges);

        this.storms.forEach(s => {
            s.bri = this.calculateBRI(s);
            s.lrs = this.calculateLRS(s);

            // BRI label
            if (s.bri >= 90) s.briLabel = 'Extreme';
            else if (s.bri >= 75) s.briLabel = 'Exceptional';
            else if (s.bri >= 60) s.briLabel = 'Major';
            else if (s.bri >= 45) s.briLabel = 'Significant';
            else if (s.bri >= 30) s.briLabel = 'Moderate';
            else s.briLabel = 'Minor';

            // LRS label
            if (s.lrs >= 75) s.lrsLabel = 'Catastrophic';
            else if (s.lrs >= 55) s.lrsLabel = 'Severe';
            else if (s.lrs >= 35) s.lrsLabel = 'Significant';
            else if (s.lrs >= 15) s.lrsLabel = 'Moderate';
            else s.lrsLabel = 'Minor';

            s.date = new Date(s.y, (s.m || 6) - 1, s.d || 15);
        });

        this.storms.sort((a, b) => b.bri - a.bri);
    }

    // ====== BRI (Buffy Reanalysis Index) ======
    calculateBRI(storm) {
        const wis = (storm.wind / this.maxWind) * 100;
        const maxPres = 1050;
        const presRatio = (maxPres - storm.pres) / (maxPres - this.minPressure);
        const pss = Math.min(100, Math.max(0, presRatio * 100));
        const as = (storm.ace / this.maxAce) * 100;
        const expectedAce = (storm.wind / 10) ** 2 * 0.8;
        const durationFactor = expectedAce > 0 ? storm.ace / expectedAce : 1;
        const ls = Math.min(100, durationFactor * 40);
        const bri = 0.35 * wis + 0.25 * pss + 0.25 * as + 0.15 * ls;
        return Math.round(bri * 10) / 10;
    }

    // ====== LRS (Landfall Reanalysis Score) ======
    // Composite of 3 sub-scores for landfall severity:
    //   LWS (Landfall Wind Score): 40% — wind at landfall
    //   SSS (Storm Surge Score): 35% — surge height normalized
    //   IDS (Intensity Drop Score): 25% — how intense at landfall vs peak (less drop = worse)
    calculateLRS(storm) {
        if (!storm.lfRegion || storm.lfRegion === 'OpenOcean' || storm.lfRegion === 'OpenAtlantic' || !storm.lfWind) {
            return 0; // No landfall = no LRS
        }

        // 1. Landfall Wind Score (0-100)
        const lws = (storm.lfWind / this.maxLfWind) * 100;

        // 2. Storm Surge Score (0-100)
        const sss = this.maxSurge > 0 ? (storm.lfSurge / this.maxSurge) * 100 : 0;

        // 3. Intensity Drop Score (0-100)
        // Small drop = storm was intense at landfall = higher score
        const ids = Math.max(0, 100 - (storm.lfDropPct || 0) * 1.5);

        // LRS Composite (0-100)
        const lrs = 0.40 * lws + 0.35 * sss + 0.25 * ids;

        return Math.round(lrs * 10) / 10;
    }

    // Get storms filtered & sorted
    query(filters) {
        let results = [...this.storms];

        if (filters.yearFrom) results = results.filter(s => s.y >= filters.yearFrom);
        if (filters.yearTo) results = results.filter(s => s.y <= filters.yearTo);
        if (filters.minCat) results = results.filter(s => s.cat >= filters.minCat);
        if (filters.basin && filters.basin !== 'all') results = results.filter(s => s.basin === filters.basin);
        if (filters.search) {
            const q = filters.search.toLowerCase();
            results = results.filter(s => s.name.toLowerCase().includes(q));
        }
        if (filters.lfRegion && filters.lfRegion !== 'all') {
            results = results.filter(s => s.lfRegion === filters.lfRegion);
        }

        const field = filters.sortBy || 'bri';
        const order = filters.sortOrder || 'desc';
        results.sort((a, b) => {
            let va = a[field], vb = b[field];
            if (field === 'name') { va = (va || '').toLowerCase(); vb = (vb || '').toLowerCase(); }
            if (field === 'year') { va = a.y; vb = b.y; }
            if (field === 'lrs') { va = a.lrs || 0; vb = b.lrs || 0; }
            if (typeof va === 'string') {
                const cmp = va.localeCompare(vb);
                return order === 'desc' ? -cmp : cmp;
            }
            return order === 'desc' ? vb - va : va - vb;
        });

        return results;
    }

    getYearlyAggregates(minYear, maxYear) {
        const years = {};
        for (let y = minYear; y <= maxYear; y++) years[y] = { count: 0, briSum: 0, aceSum: 0, maxBri: 0, maxAce: 0, bestStorm: null, cats: [0,0,0,0,0,0], lfCount: 0, lfSum: 0 };

        this.storms.forEach(s => {
            if (s.y < minYear || s.y > maxYear) return;
            const yr = years[s.y];
            if (!yr) return;
            yr.count++;
            yr.briSum += s.bri;
            yr.aceSum += s.ace;
            if (s.bri > yr.maxBri) { yr.maxBri = s.bri; yr.bestStorm = s; }
            if (s.ace > yr.maxAce) yr.maxAce = s.ace;
            if (s.cat >= 1 && s.cat <= 5) yr.cats[s.cat]++;
            if (s.lrs > 0) { yr.lfCount++; yr.lfSum += s.lrs; }
        });

        return Object.entries(years).map(([year, d]) => ({
            year: parseInt(year),
            count: d.count,
            avgBri: d.count > 0 ? Math.round(d.briSum / d.count * 10) / 10 : 0,
            maxBri: Math.round(d.maxBri * 10) / 10,
            avgAce: d.count > 0 ? Math.round(d.aceSum / d.count * 10) / 10 : 0,
            avgLrs: d.lfCount > 0 ? Math.round(d.lfSum / d.lfCount * 10) / 10 : 0,
            bestStorm: d.bestStorm,
            cats: d.cats
        }));
    }

    // Get landfall stats by region
    getLandfallByRegion() {
        const regions = {};
        this.storms.forEach(s => {
            const r = s.lfRegion || 'OpenOcean';
            if (!regions[r]) regions[r] = { count: 0, lrsSum: 0, storms: [], deaths: 0, damage: 0 };
            regions[r].count++;
            regions[r].lrsSum += s.lrs || 0;
            regions[r].deaths += s.deaths || 0;
            regions[r].damage += s.damage || 0;
            if (s.lrs > 0) regions[r].storms.push(s);
        });
        return Object.entries(regions)
            .filter(([r]) => r !== 'OpenOcean' && r !== 'OpenAtlantic')
            .map(([region, d]) => ({
                region,
                count: d.count,
                avgLrs: d.count > 0 ? Math.round(d.lrsSum / d.count * 10) / 10 : 0,
                deaths: d.deaths,
                damage: d.damage,
                topStorm: d.storms.sort((a,b) => (b.lrs||0) - (a.lrs||0))[0]
            }))
            .sort((a, b) => b.avgLrs - a.avgLrs);
    }
}

// =================================================================
// UI CONTROLLER
// =================================================================
class HurricaneUI {
    constructor() {
        this.engine = new BuffyReanalysisEngine(HURRICANE_DATABASE);
        this.filteredStorms = [];
        this.compareList = [];
        this.compareMode = false;
        this.currentView = 'card';
        this.init();
    }

    init() {
        this.cacheDom();
        this.bindEvents();
        this.applyFilters();
        this.updateStats(this.engine.storms);
        this.renderTrends();
    }

    $(id) { return document.getElementById(id); }

    cacheDom() {
        this.els = {
            totalStorms: this.$('totalStorms'),
            totalYears: this.$('totalYears'),
            yearFrom: this.$('yearFrom'),
            yearTo: this.$('yearTo'),
            basinFilter: this.$('basinFilter'),
            lfRegionFilter: this.$('lfRegionFilter'),
            searchInput: this.$('searchInput'),
            applyFilters: this.$('applyFilters'),
            resetFilters: this.$('resetFilters'),
            sortBy: this.$('sortBy'),
            sortOrder: document.querySelectorAll('input[name="sortOrder"]'),
            resultCount: this.$('resultCount'),
            cardView: this.$('cardView'),
            tableView: this.$('tableView'),
            trendsView: this.$('trendsView'),
            tableBody: this.$('tableBody'),
            viewTrends: this.$('viewTrends'),
            viewTable: this.$('viewTable'),
            viewCard: this.$('viewCard'),
            exportCSV: this.$('exportCSV'),
            toggleCompare: this.$('toggleCompare'),
            compareListEl: this.$('compareList'),
            compareSelected: this.$('compareSelected'),
            compareModal: this.$('compareModal'),
            compareBody: this.$('compareBody'),
            closeCompare: this.$('closeCompare'),
            detailModal: this.$('detailModal'),
            detailTitle: this.$('detailTitle'),
            detailBody: this.$('detailBody'),
            closeDetail: this.$('closeDetail'),
            avgBri: this.$('avgBri'),
            avgAce: this.$('avgAce'),
            worstStorm: this.$('worstStorm'),
            c5Count: this.$('c5Count'),
            catBtns: document.querySelectorAll('.cat-btn'),
        };
    }

    bindEvents() {
        this.els.applyFilters.addEventListener('click', () => this.applyFilters());
        this.els.resetFilters.addEventListener('click', () => this.resetFilters());
        this.els.viewTrends.addEventListener('click', () => this.setView('trends'));
        this.els.viewTable.addEventListener('click', () => this.setView('table'));
        this.els.viewCard.addEventListener('click', () => this.setView('card'));
        this.els.exportCSV.addEventListener('click', () => this.exportCSV());
        this.els.toggleCompare.addEventListener('click', () => this.toggleCompareMode());
        this.els.compareSelected.addEventListener('click', () => this.showCompare());
        this.els.closeCompare.addEventListener('click', () => this.els.compareModal.style.display = 'none');
        this.els.closeDetail.addEventListener('click', () => this.els.detailModal.style.display = 'none');

        this.els.catBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.els.catBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.applyFilters();
            });
        });

        this.els.searchInput.addEventListener('keyup', (e) => { if (e.key === 'Enter') this.applyFilters(); });

        document.querySelectorAll('.modal-overlay').forEach(el => {
            el.addEventListener('click', (e) => { if (e.target === el) el.style.display = 'none'; });
        });

        document.querySelectorAll('.data-table th').forEach(th => {
            th.addEventListener('click', () => {
                const field = th.dataset.sort;
                if (!field) return;
                this.els.sortBy.value = field;
                this.applyFilters();
            });
        });
    }

    applyFilters() {
        const activeCat = document.querySelector('.cat-btn.active');
        const minCat = parseInt(activeCat?.dataset.cat || '0');
        const filters = {
            yearFrom: parseInt(this.els.yearFrom.value) || 1851,
            yearTo: parseInt(this.els.yearTo.value) || 2024,
            minCat,
            basin: this.els.basinFilter.value,
            lfRegion: this.els.lfRegionFilter ? this.els.lfRegionFilter.value : 'all',
            search: this.els.searchInput.value,
            sortBy: this.els.sortBy.value || 'bri',
            sortOrder: document.querySelector('input[name="sortOrder"]:checked')?.value || 'desc'
        };

        this.filteredStorms = this.engine.query(filters);
        this.render();
        this.updateStats(this.filteredStorms);
        this.updateTrends(this.filteredStorms);
        this.els.resultCount.textContent = `Showing ${this.filteredStorms.length} storms`;
    }

    resetFilters() {
        this.els.yearFrom.value = 1851;
        this.els.yearTo.value = 2024;
        this.els.basinFilter.value = 'all';
        if (this.els.lfRegionFilter) this.els.lfRegionFilter.value = 'all';
        this.els.searchInput.value = '';
        this.els.sortBy.value = 'bri';
        document.querySelector('input[name="sortOrder"][value="desc"]').checked = true;
        this.els.catBtns.forEach(b => b.classList.remove('active'));
        this.els.catBtns[0].classList.add('active');
        this.applyFilters();
    }

    render() { this.renderCards(); this.renderTable(); }

    renderCards() {
        const container = this.els.cardView;
        container.innerHTML = this.filteredStorms.map(s => `
            <div class="storm-card" data-id="${s.id}" data-cat="${s.cat}">
                <input type="checkbox" class="compare-check" data-id="${s.id}" ${this.compareList.includes(s.id) ? 'checked' : ''} />
                <div class="storm-card-header">
                    <div>
                        <div class="storm-name">${s.name}</div>
                        <div class="storm-year">${s.y} ${s.lfRegion && s.lfRegion !== 'OpenOcean' && s.lfRegion !== 'OpenAtlantic' ? `· <span style="color:var(--orange);font-size:10px;">${s.lfRegion}</span>` : ''}</div>
                    </div>
                    <span class="storm-cat-badge" data-cat="${s.cat}">C${s.cat}</span>
                </div>
                <div class="storm-card-body">
                    <div class="storm-stat">
                        <span class="storm-stat-label">Wind</span>
                        <span class="storm-stat-value">${s.wind} kt</span>
                    </div>
                    <div class="storm-stat">
                        <span class="storm-stat-label">Pressure</span>
                        <span class="storm-stat-value">${s.pres} mb</span>
                    </div>
                    <div class="storm-stat">
                        <span class="storm-stat-label">ACE</span>
                        <span class="storm-stat-value">${s.ace.toFixed(1)}</span>
                    </div>
                    <div class="storm-stat">
                        <span class="storm-stat-label">LRS</span>
                        <span class="storm-stat-value" style="color:${s.lrs > 0 ? 'var(--orange)' : 'var(--text-muted)'};">${s.lrs > 0 ? s.lrs.toFixed(1) : '--'}</span>
                    </div>
                </div>
                <div class="storm-card-footer">
                    <div class="bri-score">
                        BRI ⭐ <strong>${s.bri.toFixed(1)}</strong>
                        ${s.lrs > 0 ? `<span style="color:var(--orange);font-size:10px;font-weight:400;margin-left:8px;">🌊 LRS ${s.lrs.toFixed(1)}</span>` : ''}
                        <span style="color:var(--text-muted);font-size:10px;font-weight:400;margin-left:4px;">${s.briLabel}</span>
                    </div>
                </div>
            </div>
        `).join('');

        container.querySelectorAll('.storm-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (e.target.type === 'checkbox') return;
                const id = parseInt(card.dataset.id);
                const storm = this.engine.storms.find(s => s.id === id);
                if (storm) this.showDetail(storm);
            });
        });

        container.querySelectorAll('.compare-check').forEach(cb => {
            if (this.compareMode) { cb.style.display = 'block'; cb.style.opacity = '0.6'; }
            else { cb.style.display = 'none'; }
            cb.addEventListener('change', () => {
                const id = parseInt(cb.dataset.id);
                if (cb.checked) { if (!this.compareList.includes(id)) this.compareList.push(id); }
                else { this.compareList = this.compareList.filter(i => i !== id); }
                this.updateCompareList();
            });
        });
    }

    renderTable() {
        const tbody = this.els.tableBody;
        tbody.innerHTML = this.filteredStorms.map(s => `
            <tr data-id="${s.id}">
                <td>${s.name}</td>
                <td>${s.y}</td>
                <td><span class="cat-cell" style="background:rgba(${s.cat===5?'255,80,80':s.cat===4?'255,140,66':s.cat===3?'255,200,0':s.cat===2?'72,217,160':'110,181,255'},0.15);color:var(--cat${s.cat});">${s.cat}</span></td>
                <td>${s.wind}</td>
                <td>${s.pres}</td>
                <td>${s.ace.toFixed(1)}</td>
                <td>${s.lrs > 0 ? `<span style="color:var(--orange);font-weight:600;">${s.lrs.toFixed(1)}</span>` : '<span style="color:var(--text-muted)">--</span>'}</td>
                <td><strong style="color:var(--accent);">${s.bri.toFixed(1)}</strong></td>
            </tr>
        `).join('');

        tbody.querySelectorAll('tr').forEach(row => {
            row.addEventListener('click', () => {
                const id = parseInt(row.dataset.id);
                const storm = this.engine.storms.find(s => s.id === id);
                if (storm) this.showDetail(storm);
            });
        });
    }

    updateStats(storms) {
        if (storms.length === 0) {
            this.els.avgBri.textContent = '--';
            this.els.avgAce.textContent = '--';
            this.els.worstStorm.textContent = '--';
            this.els.c5Count.textContent = '--';
            return;
        }
        const avgBri = storms.reduce((a, s) => a + s.bri, 0) / storms.length;
        const avgAce = storms.reduce((a, s) => a + s.ace, 0) / storms.length;
        const worst = [...storms].sort((a, b) => b.bri - a.bri)[0];
        const c5Count = storms.filter(s => s.cat >= 5).length;
        this.els.avgBri.textContent = avgBri.toFixed(1);
        this.els.avgAce.textContent = avgAce.toFixed(1);
        this.els.worstStorm.textContent = worst ? `${worst.name} (${worst.bri.toFixed(1)})` : '--';
        this.els.c5Count.textContent = c5Count;
        this.els.totalStorms.textContent = this.engine.storms.length;
        const years = new Set(this.engine.storms.map(s => s.y));
        this.els.totalYears.textContent = years.size;
    }

    setView(view) {
        this.currentView = view;
        this.els.cardView.style.display = view === 'card' ? 'grid' : 'none';
        this.els.tableView.style.display = view === 'table' ? 'block' : 'none';
        this.els.trendsView.style.display = view === 'trends' ? 'block' : 'none';
        [this.els.viewCard, this.els.viewTable, this.els.viewTrends].forEach(b => b.classList.remove('active'));
        if (view === 'card') this.els.viewCard.classList.add('active');
        if (view === 'table') this.els.viewTable.classList.add('active');
        if (view === 'trends') this.els.viewTrends.classList.add('active');
        if (view === 'trends') this.renderTrends();
    }

    updateTrends(storms) {
        if (this.currentView !== 'trends') return;
        this.renderTrends();
    }

    renderTrends() {
        const data = this.engine.getYearlyAggregates(1851, 2024);
        const smooth = (arr, field) => arr.map((d, i) => {
            const window = arr.slice(Math.max(0, i - 2), Math.min(arr.length, i + 3));
            return window.reduce((a, w) => a + (w[field] || 0), 0) / window.length;
        });
        const years = data.map(d => d.year);
        const avgBri = smooth(data, 'avgBri');
        const avgAce = smooth(data, 'avgAce');
        const avgLrs = smooth(data, 'avgLrs');
        this.drawBRIChart(years, avgBri, data.map(d => d.maxBri));
        this.drawACEChart(years, avgAce);
        this.drawCategoryChart(data);
        this.drawTop10();
        this.drawScatter();
        this.drawLandfallChart(years, avgLrs, data.map(d => d.count));
    }

    drawBRIChart(years, avgBri, maxBri) {
        const canvas = this.$('briChart');
        if (!canvas || canvas.offsetParent === null) return;
        const ctx = canvas.getContext('2d');
        const rect = canvas.parentElement.getBoundingClientRect();
        canvas.width = Math.max(rect.width - 32, 320);
        canvas.height = 280;
        const w = canvas.width, h = canvas.height;
        const pad = { top: 20, right: 20, bottom: 40, left: 50 };
        const cw = w - pad.left - pad.right, ch = h - pad.top - pad.bottom;
        const maxVal = 100, minYear = years[0], maxYear = years[years.length - 1];
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(42,53,80,0.5)'; ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
            const y = pad.top + ch * (1 - i / 4);
            ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(w - pad.right, y); ctx.stroke();
            ctx.fillStyle = '#5a6a88'; ctx.font = '10px sans-serif'; ctx.textAlign = 'right';
            ctx.fillText((i * 25).toString(), pad.left - 8, y + 3);
        }
        ctx.fillStyle = '#5a6a88'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
        for (let y = 1860; y <= 2020; y += 20) {
            const x = pad.left + cw * (y - minYear) / (maxYear - minYear);
            ctx.fillText(y.toString(), x, h - pad.bottom + 16);
        }
        ctx.strokeStyle = '#00c8ff'; ctx.lineWidth = 2;
        ctx.beginPath();
        avgBri.forEach((v, i) => { const x = pad.left + cw * (years[i] - minYear) / (maxYear - minYear); const y = pad.top + ch * (1 - v / maxVal); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,80,80,0.6)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
        ctx.beginPath();
        maxBri.forEach((v, i) => { const x = pad.left + cw * (years[i] - minYear) / (maxYear - minYear); const y = pad.top + ch * (1 - v / maxVal); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
        ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#00c8ff'; ctx.font = '11px sans-serif'; ctx.textAlign = 'left';
        ctx.fillText('Avg BRI', w - pad.right - 80, pad.top + 14);
        ctx.fillStyle = 'rgba(255,80,80,0.6)'; ctx.fillText('Max BRI', w - pad.right - 80, pad.top + 30);
    }

    drawACEChart(years, avgAce) {
        const canvas = this.$('aceChart');
        if (!canvas || canvas.offsetParent === null) return;
        const ctx = canvas.getContext('2d');
        const rect = canvas.parentElement.getBoundingClientRect();
        canvas.width = Math.max(rect.width - 32, 320); canvas.height = 220;
        const w = canvas.width, h = canvas.height, pad = { top: 20, right: 20, bottom: 36, left: 50 };
        const cw = w - pad.left - pad.right, ch = h - pad.top - pad.bottom;
        const maxVal = 30, minYear = years[0], maxYear = years[years.length - 1];
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(42,53,80,0.5)'; ctx.lineWidth = 1;
        for (let i = 0; i <= 3; i++) { const y = pad.top + ch * (1 - i / 3); ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(w - pad.right, y); ctx.stroke(); ctx.fillStyle = '#5a6a88'; ctx.font = '10px sans-serif'; ctx.textAlign = 'right'; ctx.fillText((i * 10).toString(), pad.left - 8, y + 3); }
        const gradient = ctx.createLinearGradient(0, pad.top, 0, pad.top + ch);
        gradient.addColorStop(0, 'rgba(255,100,50,0.2)'); gradient.addColorStop(1, 'rgba(255,100,50,0)');
        ctx.fillStyle = gradient; ctx.beginPath();
        avgAce.forEach((v, i) => { const x = pad.left + cw * (years[i] - minYear) / (maxYear - minYear); const y = pad.top + ch * (1 - v / maxVal); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
        ctx.lineTo(pad.left + cw, pad.top + ch); ctx.lineTo(pad.left, pad.top + ch); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ff6432'; ctx.lineWidth = 2; ctx.beginPath();
        avgAce.forEach((v, i) => { const x = pad.left + cw * (years[i] - minYear) / (maxYear - minYear); const y = pad.top + ch * (1 - v / maxVal); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
        ctx.stroke();
        ctx.fillStyle = '#5a6a88'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
        for (let y = 1860; y <= 2020; y += 20) { const x = pad.left + cw * (y - minYear) / (maxYear - minYear); ctx.fillText(y.toString(), x, h - pad.bottom + 14); }
        ctx.fillStyle = '#ff6432'; ctx.font = '11px sans-serif'; ctx.textAlign = 'left'; ctx.fillText('ACE (5yr avg)', w - pad.right - 80, pad.top + 14);
    }

    drawCategoryChart(data) {
        const canvas = this.$('catChart');
        if (!canvas || canvas.offsetParent === null) return;
        const ctx = canvas.getContext('2d');
        const rect = canvas.parentElement.getBoundingClientRect();
        canvas.width = Math.max(rect.width - 32, 320); canvas.height = 220;
        const w = canvas.width, h = canvas.height, pad = { top: 20, right: 80, bottom: 36, left: 50 };
        const cw = w - pad.left - pad.right, ch = h - pad.top - pad.bottom;
        ctx.clearRect(0, 0, w, h);
        const catColors = ['#6eb5ff', '#48d9a0', '#ffc800', '#ff8c42', '#ff5050'];
        const eras = [{label:'1851-1900',range:[1851,1900]},{label:'1901-1950',range:[1901,1950]},{label:'1951-2000',range:[1951,2000]},{label:'2001-2024',range:[2001,2024]}];
        const eraData = eras.map(era => { const range = data.filter(d => d.year >= era.range[0] && d.year <= era.range[1]); const cats = [0,0,0,0,0]; range.forEach(d => { for (let i = 0; i < 5; i++) cats[i] += d.cats[i+1]; }); return { label: era.label, cats, total: cats.reduce((a,b)=>a+b,0) }; });
        const barW = cw / eraData.length * 0.6, gap = cw / eraData.length;
        eraData.forEach((era, ei) => { const bx = pad.left + ei * gap + (gap - barW) / 2; let stackY = pad.top + ch; for (let ci = 4; ci >= 0; ci--) { const hgt = era.total > 0 ? (era.cats[ci] / era.total) * ch : 0; const y = stackY - hgt; ctx.fillStyle = catColors[ci]; ctx.fillRect(bx, y, barW, hgt); stackY = y; } ctx.fillStyle = '#8899bb'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(era.label, pad.left + ei * gap + gap / 2, h - pad.bottom + 14); });
        let lx = w - pad.right + 10, ly = pad.top + 10;
        ['C1','C2','C3','C4','C5'].forEach((name, i) => { ctx.fillStyle = catColors[i]; ctx.fillRect(lx, ly + i * 18, 12, 12); ctx.fillStyle = '#8899bb'; ctx.font = '11px sans-serif'; ctx.textAlign = 'left'; ctx.fillText(name, lx + 18, ly + i * 18 + 10); });
    }

    drawTop10() {
        const canvas = this.$('top10Chart');
        if (!canvas || canvas.offsetParent === null) return;
        const ctx = canvas.getContext('2d');
        const rect = canvas.parentElement.getBoundingClientRect();
        canvas.width = Math.max(rect.width - 32, 320); canvas.height = 280;
        const w = canvas.width, h = canvas.height, pad = { top: 20, right: 20, bottom: 60, left: 150 };
        const cw = w - pad.left - pad.right, ch = h - pad.top - pad.bottom;
        ctx.clearRect(0, 0, w, h);
        const top10 = [...this.engine.storms].sort((a, b) => b.bri - a.bri).slice(0, 10);
        const maxBri = top10[0]?.bri || 100, barH = ch / top10.length * 0.7, gap = ch / top10.length;
        const colors = ['#ff5050','#ff5050','#ff5050','#ff8c42','#ff8c42','#ff8c42','#ffc800','#ffc800','#48d9a0','#6eb5ff'];
        ctx.strokeStyle = 'rgba(42,53,80,0.5)'; ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) { const x = pad.left + cw * i / 4; ctx.beginPath(); ctx.moveTo(x, pad.top); ctx.lineTo(x, pad.top + ch); ctx.stroke(); }
        top10.forEach((storm, i) => { const y = pad.top + i * gap + (gap - barH) / 2; const bw = (storm.bri / maxBri) * cw; ctx.fillStyle = colors[i] || '#00c8ff'; ctx.fillRect(pad.left, y, bw, barH); ctx.fillStyle = '#e8edf5'; ctx.font = '12px sans-serif'; ctx.textAlign = 'right'; ctx.fillText(`${storm.name} (${storm.y})`, pad.left - 10, y + barH / 2 + 4); ctx.fillStyle = '#00c8ff'; ctx.font = '11px sans-serif'; ctx.textAlign = 'left'; ctx.fillText(`${storm.bri.toFixed(1)}`, pad.left + bw + 6, y + barH / 2 + 4); });
    }

    drawScatter() {
        const canvas = this.$('scatterChart');
        if (!canvas || canvas.offsetParent === null) return;
        const ctx = canvas.getContext('2d');
        const rect = canvas.parentElement.getBoundingClientRect();
        canvas.width = Math.max(rect.width - 32, 320); canvas.height = 280;
        const w = canvas.width, h = canvas.height, pad = { top: 20, right: 20, bottom: 40, left: 60 };
        const cw = w - pad.left - pad.right, ch = h - pad.top - pad.bottom;
        ctx.clearRect(0, 0, w, h);
        const storms = this.engine.storms, minPress = Math.min(...storms.map(s => s.pres)) - 10, maxPress = 1020, maxWind = Math.max(...storms.map(s => s.wind)) + 10;
        ctx.strokeStyle = 'rgba(42,53,80,0.3)'; ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) { const px = pad.left + cw * i / 4, py = pad.top + ch * i / 4; ctx.beginPath(); ctx.moveTo(pad.left, py); ctx.lineTo(pad.left + cw, py); ctx.stroke(); ctx.beginPath(); ctx.moveTo(px, pad.top); ctx.lineTo(px, pad.top + ch); ctx.stroke(); }
        ctx.fillStyle = '#5a6a88'; ctx.font = '10px sans-serif';
        for (let i = 0; i <= 4; i++) { const px = pad.left + cw * i / 4, press = maxPress - (maxPress - minPress) * i / 4; ctx.textAlign = 'center'; ctx.fillText(Math.round(press).toString(), px, h - pad.bottom + 14); const wind = maxWind * i / 4; ctx.textAlign = 'right'; ctx.fillText(Math.round(wind).toString(), pad.left - 8, pad.top + ch - ch * i / 4 + 3); }
        ctx.textAlign = 'center'; ctx.fillText('Pressure (mb)', pad.left + cw / 2, h - 6);
        ctx.save(); ctx.translate(12, pad.top + ch / 2); ctx.rotate(-Math.PI / 2); ctx.fillText('Wind (kt)', 0, 0); ctx.restore();
        const catColors = ['#6eb5ff','#48d9a0','#ffc800','#ff8c42','#ff5050'];
        storms.forEach(s => { const x = pad.left + cw * (1 - (s.pres - minPress) / (maxPress - minPress)), y = pad.top + ch * (1 - s.wind / maxWind); ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fillStyle = catColors[Math.min(s.cat - 1, 4)] || '#6eb5ff'; ctx.globalAlpha = 0.6; ctx.fill(); ctx.globalAlpha = 1; });
        const valid = storms.filter(s => s.wind > 0 && s.pres > 0);
        if (valid.length > 2) {
            const n = valid.length, sx = valid.reduce((a, s) => a + s.pres, 0), sy = valid.reduce((a, s) => a + s.wind, 0), sxx = valid.reduce((a, s) => a + s.pres * s.pres, 0), sxy = valid.reduce((a, s) => a + s.pres * s.wind, 0);
            const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx), inter = (sy - slope * sx) / n;
            ctx.strokeStyle = 'rgba(0,200,255,0.4)'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4]);
            const clampY = (y) => Math.max(pad.top, Math.min(pad.top + ch, y));
            ctx.beginPath(); ctx.moveTo(pad.left, clampY(pad.top + ch * (1 - (slope * maxPress + inter) / maxWind))); ctx.lineTo(pad.left + cw, clampY(pad.top + ch * (1 - (slope * minPress + inter) / maxWind))); ctx.stroke(); ctx.setLineDash([]);
        }
    }

    // ====== NEW: LANDFALL CHART ======
    drawLandfallChart(years, avgLrs, counts) {
        const canvas = this.$('landfallChart');
        if (!canvas || canvas.offsetParent === null) return;
        const ctx = canvas.getContext('2d');
        const rect = canvas.parentElement.getBoundingClientRect();
        canvas.width = Math.max(rect.width - 32, 320); canvas.height = 260;
        const w = canvas.width, h = canvas.height, pad = { top: 20, right: 20, bottom: 40, left: 50 };
        const cw = w - pad.left - pad.right, ch = h - pad.top - pad.bottom;
        const maxVal = Math.max(...avgLrs.filter(v => v > 0), 30);
        const minYear = years[0], maxYear = years[years.length - 1];
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(42,53,80,0.5)'; ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) { const y = pad.top + ch * (1 - i / 4); ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(w - pad.right, y); ctx.stroke(); ctx.fillStyle = '#5a6a88'; ctx.font = '10px sans-serif'; ctx.textAlign = 'right'; ctx.fillText(Math.round(i * maxVal / 4).toString(), pad.left - 8, y + 3); }
        ctx.fillStyle = '#5a6a88'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
        for (let y = 1860; y <= 2020; y += 20) { const x = pad.left + cw * (y - minYear) / (maxYear - minYear); ctx.fillText(y.toString(), x, h - pad.bottom + 16); }
        // Fill area
        const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + ch);
        grad.addColorStop(0, 'rgba(255,140,66,0.2)'); grad.addColorStop(1, 'rgba(255,140,66,0)');
        ctx.fillStyle = grad; ctx.beginPath();
        avgLrs.forEach((v, i) => { const x = pad.left + cw * (years[i] - minYear) / (maxYear - minYear); const y = pad.top + ch * (1 - v / maxVal); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
        ctx.lineTo(pad.left + cw, pad.top + ch); ctx.lineTo(pad.left, pad.top + ch); ctx.closePath(); ctx.fill();
        // Line
        ctx.strokeStyle = '#ff8c42'; ctx.lineWidth = 2.5;
        ctx.beginPath();
        avgLrs.forEach((v, i) => { const x = pad.left + cw * (years[i] - minYear) / (maxYear - minYear); const y = pad.top + ch * (1 - v / maxVal); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
        ctx.stroke();
        // Labels
        ctx.fillStyle = '#ff8c42'; ctx.font = '11px sans-serif'; ctx.textAlign = 'left';
        ctx.fillText('Avg LRS (5yr)', w - pad.right - 80, pad.top + 14);
        ctx.fillStyle = '#5a6a88'; ctx.font = '10px sans-serif';
        ctx.fillText('Landfall Reanalysis Score', pad.left, h - 4);
    }

    toggleCompareMode() {
        this.compareMode = !this.compareMode;
        this.els.toggleCompare.textContent = this.compareMode ? 'Disable Compare' : 'Enable Compare';
        this.els.toggleCompare.style.borderColor = this.compareMode ? 'var(--accent)' : '';
        document.querySelectorAll('.storm-card').forEach(card => card.classList.toggle('compare-mode-active', this.compareMode));
        document.querySelectorAll('.compare-check').forEach(cb => { cb.style.display = this.compareMode ? 'block' : 'none'; cb.style.opacity = this.compareMode ? '0.6' : '0'; });
    }

    updateCompareList() {
        const names = this.compareList.map(id => { const storm = this.engine.storms.find(s => s.id === id); return storm ? storm.name : '?'; });
        this.els.compareListEl.innerHTML = names.map((name, i) =>
            `<div class="compare-item"><span>${name}</span><button data-id="${this.compareList[i]}">&times;</button></div>`
        ).join('');
        this.els.compareListEl.querySelectorAll('button').forEach(btn => { btn.addEventListener('click', () => { const id = parseInt(btn.dataset.id); this.compareList = this.compareList.filter(i => i !== id); this.updateCompareList(); this.renderCards(); }); });
        this.els.compareSelected.disabled = this.compareList.length < 2;
    }

    showCompare() {
        if (this.compareList.length < 2) return;
        const storms = this.compareList.map(id => this.engine.storms.find(s => s.id === id)).filter(Boolean);
        if (storms.length < 2) return;
        const fields = [
            { label: 'Year', key: 'y' }, { label: 'Category', key: 'cat' },
            { label: 'Max Wind (kt)', key: 'wind' }, { label: 'Min Pressure (mb)', key: 'pres' },
            { label: 'ACE', key: 'ace', fmt: (v) => v.toFixed(1) },
            { label: 'BRI', key: 'bri', fmt: (v) => v.toFixed(1) + ' ⭐' },
            { label: 'LRS', key: 'lrs', fmt: (v) => v > 0 ? v.toFixed(1) : 'N/A' },
            { label: 'Landfall Region', key: 'lfRegion' },
            { label: 'Landfall Wind (kt)', key: 'lfWind', fmt: (v) => v || '--' },
            { label: 'Surge (ft)', key: 'lfSurge', fmt: (v) => v > 0 ? v + '\'' : '--' },
        ];
        let html = `<table class="compare-table"><thead><tr><th>Metric</th>${storms.map(s => `<th>${s.name} (${s.y})</th>`).join('')}</tr></thead><tbody>`;
        fields.forEach(f => {
            const vals = storms.map(s => { let v = s[f.key]; if (f.fmt) v = f.fmt(v); return v; });
            const bestIdx = f.key === 'pres' ? vals.indexOf(Math.min(...vals.map(v => typeof v === 'number' ? v : 999))) : f.key === 'lfWind' ? vals.indexOf(Math.max(...vals.map(v => typeof v === 'number' ? v : -1))) : vals.indexOf(Math.max(...vals.map(v => typeof v === 'number' ? v : -1)));
            html += `<tr><td>${f.label}</td>${vals.map((v, i) => `<td class="${i === bestIdx && storms.length > 1 ? 'best' : ''}">${v}</td>`).join('')}</tr>`;
        });
        html += '</tbody></table>';
        this.els.compareBody.innerHTML = html;
        this.els.compareModal.style.display = 'flex';
    }

    // ====== DETAIL ======
    showDetail(storm) {
        this.els.detailTitle.textContent = `${storm.name} (${storm.y}) — Category ${storm.cat}`;
        this.els.detailBody.innerHTML = `
            <div class="bri-meter">
                <div class="bri-meter-fill" style="width:${storm.bri}%"></div>
                <div class="bri-meter-label">Buffy Reanalysis Index: ${storm.bri.toFixed(1)} / 100 — ${storm.briLabel}</div>
            </div>
            <div class="detail-grid">
                <div class="detail-section">
                    <h3>Intensity Metrics</h3>
                    <div class="detail-row"><span class="detail-label">Max Wind</span><span class="detail-value">${storm.wind} kt (${Math.round(storm.wind * 1.151)} mph)</span></div>
                    <div class="detail-row"><span class="detail-label">Min Pressure</span><span class="detail-value">${storm.pres} mb</span></div>
                    <div class="detail-row"><span class="detail-label">Saffir-Simpson</span><span class="detail-value" style="color:var(--cat${storm.cat});font-weight:700;">Category ${storm.cat}</span></div>
                    <div class="detail-row"><span class="detail-label">Basin</span><span class="detail-value">${storm.basin === 'AL' ? 'Atlantic' : storm.basin === 'EP' ? 'East Pacific' : storm.basin}</span></div>
                </div>
                <div class="detail-section">
                    <h3>Energy Indices</h3>
                    <div class="detail-row"><span class="detail-label">ACE</span><span class="detail-value">${storm.ace.toFixed(2)} (×10⁴ kt²)</span></div>
                    <div class="detail-row"><span class="detail-label">PDI</span><span class="detail-value">${storm.pdi.toFixed(2)} (×10⁶ kt³)</span></div>
                    <div class="detail-row"><span class="detail-label">BRI Score</span><span class="detail-value" style="color:var(--accent);font-weight:700;">${storm.bri.toFixed(1)} ⭐</span></div>
                    <div class="detail-row"><span class="detail-label">BRI Label</span><span class="detail-value">${storm.briLabel}</span></div>
                </div>
                <div class="detail-section">
                    <h3>🌊 Landfall Reanalysis</h3>
                    ${storm.lfRegion && storm.lfRegion !== 'OpenOcean' && storm.lfRegion !== 'OpenAtlantic' ? `
                        <div class="detail-row"><span class="detail-label">Region</span><span class="detail-value" style="color:var(--orange);font-weight:700;">${storm.lfRegion}</span></div>
                        <div class="detail-row"><span class="detail-label">Wind at Landfall</span><span class="detail-value">${storm.lfWind} kt (${storm.lfCat > 0 ? 'C' + storm.lfCat : 'TS'})</span></div>
                        <div class="detail-row"><span class="detail-label">Pressure at Landfall</span><span class="detail-value">${storm.lfPres} mb</span></div>
                        <div class="detail-row"><span class="detail-label">Storm Surge</span><span class="detail-value">${storm.lfSurge} ft</span></div>
                        <div class="detail-row"><span class="detail-label">Forward Speed</span><span class="detail-value">${storm.lfSpeed} mph</span></div>
                        <div class="detail-row"><span class="detail-label">Intensity Drop</span><span class="detail-value" style="color:${storm.lfDropPct < 10 ? 'var(--success)' : storm.lfDropPct < 30 ? 'var(--warning)' : 'var(--danger)'};">${storm.lfDropPct}% from peak</span></div>
                        <div class="detail-row"><span class="detail-label" style="font-weight:700;color:var(--orange);">LRS Score</span><span class="detail-value" style="font-weight:700;color:var(--orange);">${storm.lrs.toFixed(1)} — ${storm.lrsLabel}</span></div>
                        ${storm.lfWind ? `
                        <div style="margin-top:8px;">
                            <div class="bri-meter" style="height:8px;">
                                <div class="bri-meter-fill" style="width:${storm.lrs}%;height:100%;background:linear-gradient(90deg,var(--cat2),var(--cat4),var(--cat5));"></div>
                            </div>
                        </div>` : ''}
                    ` : `
                        <div style="padding:20px 0;text-align:center;color:var(--text-muted);font-size:13px;">
                            ⛵ This storm remained over open ocean<br>No landfall data available
                        </div>
                    `}
                </div>
                <div class="detail-section">
                    <h3>Impact</h3>
                    <div class="detail-row"><span class="detail-label">Estimated Deaths</span><span class="detail-value">${storm.deaths.toLocaleString()}</span></div>
                    <div class="detail-row"><span class="detail-label">Damage (USD)</span><span class="detail-value">${storm.damage ? '$' + storm.damage.toFixed(1) + 'B' : 'Unknown'}</span></div>
                    <div class="detail-row"><span class="detail-label">Date</span><span class="detail-value">${storm.m || '??'}/${storm.d || '??'}/${storm.y}</span></div>
                </div>
                <div class="detail-section full">
                    <h3>About Buffy Reanalysis</h3>
                    <p style="font-size:13px;color:var(--text-secondary);line-height:1.6;">
                        <strong style="color:var(--accent);">BRI (Buffy Reanalysis Index)</strong> — Composite of Wind Intensity (35%), Pressure Severity (25%), ACE (25%), and Longevity (15%). Holistic open-ocean severity.<br><br>
                        <strong style="color:var(--orange);">LRS (Landfall Reanalysis Score)</strong> — Composite of Landfall Wind (40%), Storm Surge (35%), and Intensity Retention (25%). Measures destructive potential at the coastline.
                    </p>
                </div>
            </div>
        `;
        this.els.detailModal.style.display = 'flex';
    }

    exportCSV() {
        if (this.filteredStorms.length === 0) { this.toast('No storms to export', 'error'); return; }
        const headers = ['Name','Year','Category','Wind(kt)','Pressure(mb)','ACE','PDI','BRI','Label','Deaths','Damage($B)','Basin','LandfallRegion','LFWind(kt)','LFSurge(ft)','LRS'];
        const rows = this.filteredStorms.map(s =>
            [s.name, s.y, s.cat, s.wind, s.pres, s.ace.toFixed(2), s.pdi.toFixed(2), s.bri.toFixed(1), s.briLabel, s.deaths, s.damage, s.basin, s.lfRegion||'none', s.lfWind||'', s.lfSurge||'0', s.lrs > 0 ? s.lrs.toFixed(1) : ''].join(',')
        );
        const csv = headers.join(',') + '\n' + rows.join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `buffy-hurricane-reanalysis-${new Date().toISOString().slice(0,10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        this.toast(`Exported ${this.filteredStorms.length} storms to CSV`, 'success');
    }

    toast(msg, type = 'info') {
        const container = this.$('toastContainer');
        const el = document.createElement('div');
        el.className = `toast ${type}`;
        el.textContent = msg;
        container.appendChild(el);
        setTimeout(() => el.remove(), 3000);
    }
}

// =================================================================
// BOOT
// =================================================================
document.addEventListener('DOMContentLoaded', () => {
    window.ui = new HurricaneUI();
});
