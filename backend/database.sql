-- phpMyAdmin SQL Dump
-- version 5.2.1deb3
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Dec 05, 2026 at 04:37 AM
-- Server version: 8.0.46-0ubuntu0.24.04.5
-- PHP Version: 8.3.6

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `react_160423189`
--

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` int NOT NULL,
  `nama_kategori` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `nama_kategori`) VALUES
(5, 'Elektronik'),
(4, 'Fashion'),
(3, 'Kosmetik'),
(1, 'Kuliner'),
(2, 'Oleh-oleh');

-- --------------------------------------------------------

--
-- Table structure for table `country`
--

CREATE TABLE `country` (
  `country_id` int NOT NULL,
  `country_iso_code` varchar(10) DEFAULT NULL,
  `country_name` varchar(200) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

--
-- Dumping data for table `country`
--

INSERT INTO `country` (`country_id`, `country_iso_code`, `country_name`) VALUES
(128, 'AE', 'United Arab Emirates'),
(129, 'AF', 'Afghanistan'),
(130, 'AO', 'Angola'),
(131, 'AR', 'Argentina'),
(132, 'AT', 'Austria'),
(133, 'AU', 'Australia'),
(134, 'AW', 'Aruba'),
(135, 'BA', 'Bosnia and Herzegovina'),
(136, 'BE', 'Belgium'),
(137, 'BG', 'Bulgaria'),
(138, 'BO', 'Bolivia'),
(139, 'BR', 'Brazil'),
(140, 'BS', 'Bahamas'),
(141, 'BT', 'Bhutan'),
(142, 'CA', 'Canada'),
(143, 'CH', 'Switzerland'),
(144, 'CL', 'Chile'),
(145, 'CM', 'Cameroon'),
(146, 'CN', 'China'),
(147, 'CO', 'Colombia'),
(148, 'CS', 'Serbia and Montenegro'),
(149, 'CY', 'Cyprus'),
(150, 'CZ', 'Czech Republic'),
(151, 'DE', 'Germany'),
(152, 'DK', 'Denmark'),
(153, 'DM', 'Dominica'),
(154, 'DO', 'Dominican Republic'),
(155, 'DZ', 'Algeria'),
(156, 'EC', 'Ecuador'),
(157, 'EG', 'Egypt'),
(158, 'ES', 'Spain'),
(159, 'FI', 'Finland'),
(160, 'FJ', 'Fiji'),
(161, 'FR', 'France'),
(162, 'GB', 'United Kingdom'),
(163, 'GP', 'Guadaloupe'),
(164, 'GR', 'Greece'),
(165, 'GY', 'Guyana'),
(166, 'HK', 'Hong Kong'),
(167, 'HU', 'Hungary'),
(168, 'ID', 'Indonesia'),
(169, 'IE', 'Ireland'),
(170, 'IL', 'Israel'),
(171, 'IN', 'India'),
(172, 'IR', 'Iran'),
(173, 'IS', 'Iceland'),
(174, 'IT', 'Italy'),
(175, 'JM', 'Jamaica'),
(176, 'JO', 'Jordan'),
(177, 'JP', 'Japan'),
(178, 'KE', 'Kenya'),
(179, 'KG', 'Kyrgyz Republic'),
(180, 'KH', 'Cambodia'),
(181, 'KR', 'South Korea'),
(182, 'KZ', 'Kazakhstan'),
(183, 'LB', 'Lebanon'),
(184, 'LT', 'Lithuania'),
(185, 'LU', 'Luxembourg'),
(186, 'LY', 'Libyan Arab Jamahiriya'),
(187, 'MA', 'Morocco'),
(188, 'MC', 'Monaco'),
(189, 'MT', 'Malta'),
(190, 'MX', 'Mexico'),
(191, 'MY', 'Malaysia'),
(192, 'NG', 'Nigeria'),
(193, 'NL', 'Netherlands'),
(194, 'NO', 'Norway'),
(195, 'NZ', 'New Zealand'),
(196, 'PA', 'Panama'),
(197, 'PE', 'Peru'),
(198, 'PH', 'Philippines'),
(199, 'PK', 'Pakistan'),
(200, 'PL', 'Poland'),
(201, 'PT', 'Portugal'),
(202, 'RO', 'Romania'),
(203, 'RS', 'Serbia'),
(204, 'RU', 'Russia'),
(205, 'SE', 'Sweden'),
(206, 'SG', 'Singapore'),
(207, 'SI', 'Slovenia'),
(208, 'SK', 'Slovakia'),
(209, 'TH', 'Thailand'),
(210, 'TN', 'Tunisia'),
(211, 'TR', 'Turkey'),
(212, 'TW', 'Taiwan'),
(213, 'UA', 'Ukraine'),
(214, 'US', 'United States of America'),
(215, 'ZA', 'South Africa');

-- --------------------------------------------------------

--
-- Table structure for table `department`
--

CREATE TABLE `department` (
  `department_id` int NOT NULL,
  `department_name` varchar(200) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

--
-- Dumping data for table `department`
--

INSERT INTO `department` (`department_id`, `department_name`) VALUES
(1, 'Camera'),
(2, 'Directing'),
(3, 'Production'),
(4, 'Writing'),
(5, 'Editing'),
(6, 'Sound'),
(7, 'Art'),
(8, 'Costume & Make-Up'),
(9, 'Crew'),
(10, 'Visual Effects'),
(11, 'Lighting'),
(12, 'Actors');

-- --------------------------------------------------------

--
-- Table structure for table `gender`
--

CREATE TABLE `gender` (
  `gender_id` int NOT NULL,
  `gender` varchar(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

--
-- Dumping data for table `gender`
--

INSERT INTO `gender` (`gender_id`, `gender`) VALUES
(0, 'Unspecified'),
(1, 'Female'),
(2, 'Male');

-- --------------------------------------------------------

--
-- Table structure for table `genre`
--

CREATE TABLE `genre` (
  `genre_id` int NOT NULL,
  `genre_name` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

--
-- Dumping data for table `genre`
--

INSERT INTO `genre` (`genre_id`, `genre_name`) VALUES
(12, 'Adventure'),
(14, 'Fantasy'),
(16, 'Animation'),
(18, 'Drama'),
(27, 'Horror'),
(28, 'Action'),
(35, 'Comedy'),
(36, 'History'),
(37, 'Western'),
(53, 'Thriller'),
(80, 'Crime'),
(99, 'Documentary'),
(878, 'Science Fiction'),
(9648, 'Mystery'),
(10402, 'Music'),
(10749, 'Romance'),
(10751, 'Family'),
(10752, 'War'),
(10769, 'Foreign'),
(10770, 'TV Movie');

-- --------------------------------------------------------

--
-- Table structure for table `items`
--

CREATE TABLE `items` (
  `id` int NOT NULL,
  `trip_id` int NOT NULL,
  `nama_barang` varchar(150) NOT NULL,
  `harga` decimal(12,2) NOT NULL,
  `stok` int NOT NULL DEFAULT '0',
  `deskripsi` text,
  `foto_url` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `items`
--

INSERT INTO `items` (`id`, `trip_id`, `nama_barang`, `harga`, `stok`, `deskripsi`, `foto_url`, `is_active`) VALUES
(1, 1, 'Tokyo Banana', 85000.00, 12, 'Kue pisang lembut isi custard khas Tokyo.', 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=400&q=80', 1),
(2, 2, 'Hada Labo Lotion', 120000.00, 6, 'Hydrating lotion dengan hyaluronic acid premium.', 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=400&q=80', 1),
(3, 1, 'Matcha KitKat', 45000.00, 15, 'Kitkat rasa teh hijau Uji Kyoto.', 'https://images.unsplash.com/photo-1582293041079-7814c2f12063?auto=format&fit=crop&w=400&q=80', 1);

-- --------------------------------------------------------

--
-- Table structure for table `item_categories`
--

CREATE TABLE `item_categories` (
  `item_id` int NOT NULL,
  `category_id` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `item_categories`
--

INSERT INTO `item_categories` (`item_id`, `category_id`) VALUES
(1, 1),
(1, 2),
(2, 3),
(3, 1),
(3, 2);

-- --------------------------------------------------------

--
-- Table structure for table `keyword`
--

CREATE TABLE `keyword` (
  `keyword_id` int NOT NULL,
  `keyword_name` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

--
-- Dumping data for table `keyword`
--

INSERT INTO `keyword` (`keyword_id`, `keyword_name`) VALUES
(83, 'saving the world'),
(212, 'london england'),
(237, 'gay'),
(246, 'dancing'),
(282, 'video game'),
(306, 'jupiter'),
(310, 'artificial intelligence'),
(378, 'prison'),
(380, 'brother brother relationship'),
(387, 'california'),
(392, 'england'),
(393, 'civil war'),
(417, 'corruption'),
(470, 'spy'),
(488, 'moses'),
(494, 'father son relationship'),
(570, 'rape'),
(582, 'san francisco'),
(603, 'elves'),
(604, 'dwarves'),
(606, 'orcs'),
(609, 'middle-earth (tolkien)'),
(611, 'hobbit'),
(641, 'single parent'),
(679, 'cyborg'),
(703, 'detective'),
(779, 'martial arts'),
(803, 'android'),
(818, 'based on novel'),
(830, 'car race'),
(836, 'resistance'),
(839, 'mars'),
(849, 'dc comics'),
(917, 'journalism'),
(949, 'terrorist'),
(992, 'bus'),
(995, 'cinderella'),
(1157, 'wife husband relationship'),
(1201, 'austria'),
(1228, '1970s'),
(1262, 'mountains'),
(1296, 'shared universe'),
(1299, 'monster'),
(1353, 'underground'),
(1373, 'killer robot'),
(1376, 'assault rifle'),
(1406, 'night watchman'),
(1416, 'jazz'),
(1432, 'nasa'),
(1436, 'inventor'),
(1442, 'winter'),
(1448, 'distrust'),
(1475, 'telepathy'),
(1523, 'obsession'),
(1533, 'isolation'),
(1566, 'dream'),
(1576, 'technology'),
(1585, 'snake'),
(1589, 'sniper'),
(1640, 'conservatory'),
(1701, 'hero'),
(1718, 'dna'),
(1720, 'tyrannosaurus rex'),
(1766, 'velociraptor'),
(1852, 'mutant'),
(1930, 'kidnapping'),
(1956, 'world war ii'),
(1963, 'expedition'),
(1994, 'wolf'),
(2020, 'revolution'),
(2041, 'island'),
(2051, 'intelligence'),
(2095, 'anti hero'),
(2158, 'maze'),
(2176, 'music teacher'),
(2235, 'drug mule'),
(2276, 'talent'),
(2303, 'mathematician'),
(2343, 'magic'),
(2522, 'grizzly bear'),
(2598, 'museum'),
(2652, 'nazis'),
(2660, 'strong woman'),
(2766, 'mutation'),
(2857, 'elephant'),
(2858, 'sacrifice'),
(2887, 'manipulation'),
(2964, 'future'),
(3028, 'penguin'),
(3036, 'bible'),
(3070, 'mercenary'),
(3071, 'prince'),
(3077, 'leader'),
(3205, 'fairy tale'),
(3269, 'secret mission'),
(3289, 'villain'),
(3417, 'wormhole'),
(3428, 'speed'),
(3487, 'assistant'),
(3521, 'earthquake'),
(3544, 'machete'),
(3586, 'tv station'),
(3593, 'wilderness'),
(3645, 'madagascar'),
(3713, 'chase'),
(3800, 'airplane'),
(3801, 'space travel'),
(4003, 'botanist'),
(4090, 'colony'),
(4152, 'kingdom'),
(4289, 'secret agent'),
(4337, 'famine'),
(4379, 'time travel'),
(4380, 'black hole'),
(4458, 'post-apocalyptic'),
(4565, 'dystopia'),
(4580, 'van'),
(4769, 'supernatural powers'),
(4776, 'race against time'),
(4809, 'tiger'),
(4884, 'infection'),
(4978, 'immortality'),
(5086, 'telekinesis'),
(5565, 'biography'),
(5647, 'natural history'),
(5650, 'feral child'),
(5657, 'australia'),
(5774, 'forest'),
(5801, 'nerd'),
(5809, 'marriage crisis'),
(5895, 'viking'),
(5939, 'iraq'),
(6054, 'friendship'),
(6091, 'war'),
(6152, 'supernatural'),
(6259, 'psychopath'),
(6362, 'turtle'),
(6513, 'cartoon'),
(7002, 'vigilante'),
(7089, 'dominatrix'),
(7430, 'sleeping beauty'),
(7942, 'imaginary friend'),
(8056, 'quantum mechanics'),
(8764, 'times square'),
(8775, 'panther'),
(8828, 'marvel comic'),
(9454, 'frontier'),
(9663, 'sequel'),
(9673, 'love'),
(9682, 'history'),
(9685, 'futuristic'),
(9713, 'friends'),
(9714, 'remake'),
(9715, 'superhero'),
(9717, 'based on comic book'),
(9720, 'woods'),
(9740, 'sociopath'),
(9743, 'stranded'),
(9748, 'revenge'),
(9758, 'deception'),
(9785, 'perversion'),
(9826, 'murder'),
(9831, 'spaceship'),
(9882, 'space'),
(9888, 'spanking'),
(9920, 'royalty'),
(9937, 'suspense'),
(9951, 'alien'),
(10084, 'rescue'),
(10124, 'laboratory'),
(10160, 'engineering'),
(10235, 'family relationships'),
(10278, 'ninja'),
(10322, 'native american'),
(10336, 'animation'),
(10349, 'survival'),
(10364, 'mission'),
(10410, 'conspiracy'),
(10468, 'bear'),
(10562, 'on the run'),
(10607, 'transformers'),
(10617, 'disaster'),
(10629, 'vision'),
(10685, 'escape'),
(10718, 'fugitive'),
(10761, 'superhuman'),
(10787, 'jungle'),
(10794, 'snow'),
(10873, 'school'),
(10891, 'giant robot'),
(10941, 'disappearance'),
(11064, 'nazi germany'),
(11102, 'panzer'),
(11117, 'tank'),
(11219, 'navy seal'),
(11322, 'female protagonist'),
(11440, 'long take'),
(11469, 'memory loss'),
(11477, 'talking animal'),
(11513, 'cheating husband'),
(11687, 'breaking the fourth wall'),
(12332, 'apocalypse'),
(12377, 'zombie'),
(12392, 'best friend'),
(12405, 'outer space'),
(12446, 'another dimension'),
(12547, 'billionaire'),
(12554, 'dragon'),
(12616, 'dinosaur'),
(12617, 'airplane crash'),
(13014, 'orphan'),
(13040, 'electrocution'),
(13127, 'farmhouse'),
(14512, 'new york city'),
(14527, 'storm'),
(14531, 'play'),
(14544, 'robot'),
(14555, 'mi6'),
(14626, 'astronaut'),
(14643, 'battle'),
(14673, 'disease'),
(14735, 'motorcycle'),
(14751, 'youth'),
(14755, 'power outage'),
(14759, 'ape'),
(14760, 'scientist'),
(14819, 'violence'),
(14903, 'home invasion'),
(14964, 'drug'),
(15016, 'twins'),
(15068, 'one day'),
(15069, 'masked man'),
(15070, 'forever'),
(15124, 'framed'),
(15149, 'monkey'),
(15156, 'cell phone'),
(15261, 'erased memory'),
(15300, 'father daughter relationship'),
(15483, 'car chase'),
(18029, 'trapped'),
(18034, 'desert'),
(18035, 'family'),
(18101, 'bow and arrow'),
(18165, 'animal'),
(18249, 'game'),
(18253, 'moving'),
(18712, 'based on graphic novel'),
(33353, 'boy genius'),
(33479, 'single father'),
(33564, 'u.s. soldier'),
(33632, 'apartment'),
(33637, 'superpower'),
(33885, 'car'),
(33896, 'montage'),
(33977, 'medical experiment'),
(34009, 'tough girl'),
(34079, 'death'),
(40847, 'near future'),
(40850, 'destiny'),
(40870, 'race'),
(41412, 'sewer'),
(41509, 'hate'),
(41594, 'electricity'),
(50009, 'survival horror'),
(154846, 'farmer'),
(155030, 'superhero team'),
(155238, 'hijack'),
(155499, 'convoy'),
(155582, 'amusement park'),
(156028, 'broadway'),
(156039, 'space station'),
(156091, 'missing person'),
(156095, 'british secret service'),
(156395, 'imax'),
(156810, 'science'),
(156823, 'drummer'),
(157164, 'animal death'),
(157376, 'game of death'),
(157499, 'mother son relationship'),
(157894, 'ancient egypt'),
(157959, 'surgery'),
(158025, 'medical research'),
(158130, 'animal attack'),
(158175, 'bear attack'),
(158340, 'theme park'),
(158431, 'united kingdom'),
(158438, 'lost shoe'),
(158584, 'tv news'),
(158713, 'bdsm'),
(159138, 'death of son'),
(159433, 'surveillance camera'),
(160331, 'astrophysics'),
(160852, 'vienna opera'),
(161151, 'fiction'),
(161155, 'kids'),
(161184, 'reboot'),
(161219, 'consciousness'),
(161271, 'beast'),
(162344, 'antidote'),
(162484, 'future war'),
(162630, 'zero gravity'),
(162845, 'revolt'),
(162914, 'one night'),
(162988, 'dystopic future'),
(163227, 'unicorn'),
(163455, 'super powers'),
(165299, 'class prejudice'),
(166594, 'transforming robot'),
(166770, 'sex addict'),
(167625, 'talking to animals'),
(167925, 'employer employee relationship'),
(167982, 'unlikely friendship'),
(168603, 'deep space explorer'),
(169962, 'search party'),
(170418, 'public humiliation'),
(173003, 'evil stepmother'),
(173276, 'dreamer'),
(175421, 'death of husband'),
(175428, 'adventurer'),
(176095, 'jazz band'),
(176217, 'world domination'),
(177895, 'dark fantasy'),
(178010, 'jurassic park'),
(178857, 'dark horse comics'),
(179411, 'based on fairy tale'),
(179430, 'aftercreditsstinger'),
(179431, 'duringcreditsstinger'),
(180172, 'framed for murder'),
(180492, 'caste system'),
(180547, 'marvel cinematic universe'),
(181324, 'existentialism'),
(183728, 'sex tape'),
(184297, 'mystery killer'),
(185722, 'based on true events'),
(186523, 'lockdown'),
(186846, 'adaptation'),
(186847, 'retelling'),
(186849, 'literary adaptation'),
(187019, 'robot cop'),
(187028, 'gatling gun'),
(187056, 'woman director'),
(188270, 'epic battle'),
(188351, 'catastrophe'),
(188950, 'corporation'),
(188957, 'virus'),
(188959, 'plague'),
(189098, 'courage'),
(189411, 'disaster film'),
(189481, 'evil mastermind'),
(190954, 'peak oil'),
(190999, 'minions'),
(191199, 'criminal lawyer'),
(192913, 'warrior'),
(192962, 'alien attack'),
(194404, 'supervillain'),
(194976, 'fur trapper'),
(195242, 'clark kent'),
(195243, 'bruce wayne'),
(196367, 'battle for survival'),
(198423, 'moral dilemma'),
(198781, 'science experiment'),
(199073, 'wife murder'),
(204967, 'runner'),
(205399, 'muscle car'),
(206298, 'young adult'),
(206736, 'changing the past or future'),
(207268, 'neo-noir'),
(207431, 'murder suspect'),
(207569, 'human subjugation'),
(207716, 'actor'),
(207739, 'music school'),
(208289, '1980s'),
(208394, 'logician'),
(208395, 'cryptography'),
(208757, 'time paradox'),
(209141, 'followed'),
(209642, 'smithsonian'),
(209714, '3d'),
(211062, 'ethics'),
(211105, 'ramses'),
(211269, 'emotions'),
(211389, 'divergent'),
(212516, 'dark future'),
(212737, 'philosophical'),
(212760, 'interspecies romance'),
(213104, 'teen superheroes'),
(213895, 'san andreas'),
(213896, 'san andreas california'),
(213987, 'city ruin'),
(214349, 'relativity'),
(214714, 'futuristic car'),
(214715, 'futuristic city'),
(214820, 'robot human relationship'),
(215235, 'dead brother'),
(215774, 'stringer'),
(219843, 'immunity'),
(220855, 'pixels'),
(222529, 'rescue operation'),
(222665, 'missing wife'),
(223059, 'animal horror'),
(223060, 'self healing'),
(223438, 'based on young adult novel'),
(227497, 'turing test'),
(229266, 'dc extended universe'),
(233005, 'cybernetics'),
(233055, 'vienna'),
(234213, 'sword and sorcery'),
(234944, 'brain capacity'),
(234945, 'synthetic drug'),
(234946, 'human brain');

-- --------------------------------------------------------

--
-- Table structure for table `language`
--

CREATE TABLE `language` (
  `language_id` int NOT NULL,
  `language_code` varchar(10) DEFAULT NULL,
  `language_name` varchar(500) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

--
-- Dumping data for table `language`
--

INSERT INTO `language` (`language_id`, `language_code`, `language_name`) VALUES
(24574, 'en', 'English'),
(24575, 'sv', 'svenska'),
(24576, 'de', 'Deutsch'),
(24579, 'fr', 'Franu00e7ais'),
(24580, 'es', 'Espau00f1ol'),
(24587, 'zh', 'u666eu901au8bdd'),
(24588, 'ru', 'Pu0443u0441u0441u043au0438u0439'),
(24595, 'it', 'Italiano'),
(24614, 'ro', 'Romu00e2nu0103'),
(24615, 'ko', 'ud55cuad6duc5b4/uc870uc120ub9d0');

-- --------------------------------------------------------

--
-- Table structure for table `language_role`
--

CREATE TABLE `language_role` (
  `role_id` int NOT NULL,
  `language_role` varchar(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

--
-- Dumping data for table `language_role`
--

INSERT INTO `language_role` (`role_id`, `language_role`) VALUES
(1, 'Original'),
(2, 'Spoken');

-- --------------------------------------------------------

--
-- Table structure for table `master_user`
--

CREATE TABLE `master_user` (
  `user_id` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `user_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `user_password` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `master_user`
--

INSERT INTO `master_user` (`user_id`, `user_name`, `user_password`) VALUES
('superman', 'clark kent', 'sssss');

-- --------------------------------------------------------

--
-- Table structure for table `movie`
--

CREATE TABLE `movie` (
  `movie_id` int NOT NULL,
  `title` varchar(1000) DEFAULT NULL,
  `budget` int DEFAULT NULL,
  `homepage` varchar(1000) DEFAULT NULL,
  `overview` varchar(1000) DEFAULT NULL,
  `popularity` decimal(12,6) DEFAULT NULL,
  `release_date` date DEFAULT NULL,
  `revenue` bigint DEFAULT NULL,
  `runtime` int DEFAULT NULL,
  `movie_status` varchar(50) DEFAULT NULL,
  `tagline` varchar(1000) DEFAULT NULL,
  `vote_average` decimal(4,2) DEFAULT NULL,
  `vote_count` int DEFAULT NULL,
  `url_poster` varchar(500) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

--
-- Dumping data for table `movie`
--

INSERT INTO `movie` (`movie_id`, `title`, `budget`, `homepage`, `overview`, `popularity`, `release_date`, `revenue`, `runtime`, `movie_status`, `tagline`, `vote_average`, `vote_count`, `url_poster`) VALUES
(189, 'Sin City: A Dame to Kill For', 65000000, 'http://sincity-2.com/', 'Some of Sin City\'s most hard-boiled citizens cross paths with a few of its more reviled inhabitants.', 85.428395, '2014-08-20', 39407616, 102, 'Released', 'There is no justice without sin.', 6.30, 1286, 'https://upload.wikimedia.org/wikipedia/en/d/d2/Sin-City-A-Dame-to-Kill-For-teaser-poster.jpg'),
(76341, 'Mad Max: Fury Road', 150000000, 'http://www.madmaxmovie.com/', 'An apocalyptic story set in the furthest reaches of our planet, in a stark desert landscape where humanity is broken, and most everyone is crazed fighting for the necessities of life. Within this world exist two rebels on the run who just might be able to restore order. There\'s Max, a man of action and a man of few words, who seeks peace of mind following the loss of his wife and child in the aftermath of the chaos. And Furiosa, a woman of action and a woman who believes her path to survival may be achieved if she can make it across the desert back to her childhood homeland.', 434.278564, '2015-05-13', 378858340, 120, 'Released', 'What a Lovely Day.', 7.20, 9427, 'https://upload.wikimedia.org/wikipedia/en/6/6e/Mad_Max_Fury_Road.jpg'),
(76757, 'Jupiter Ascending', 176000003, 'http://www.jupiterascending.com', 'In a universe where human genetic material is the most precious commodity, an impoverished young Earth woman becomes the key to strategic maneuvers and internal strife within a powerful dynasty…', 85.369080, '2015-02-04', 183987723, 124, 'Released', 'Expand your universe.', 5.20, 2768, 'https://upload.wikimedia.org/wikipedia/en/7/76/%27Jupiter_Ascending%27_Theatrical_Poster.jpg'),
(82702, 'How to Train Your Dragon 2', 145000000, 'http://www.howtotrainyourdragon.com/', 'The thrilling second chapter of the epic How To Train Your Dragon trilogy brings back the fantastical world of Hiccup and Toothless five years later. While Astrid, Snotlout and the rest of the gang are challenging each other to dragon races (the island\'s new favorite contact sport), the now inseparable pair journey through the skies, charting unmapped territories and exploring new worlds. When one of their adventures leads to the discovery of a secret ice cave that is home to hundreds of new wild dragons and the mysterious Dragon Rider, the two friends find themselves at the center of a battle to protect the peace.', 100.213910, '2014-06-12', 609123048, 102, 'Released', 'The training is over.', 7.60, 3106, 'https://upload.wikimedia.org/wikipedia/en/a/af/How_to_Train_Your_Dragon_2_poster.jpg'),
(87101, 'Terminator Genisys', 155000000, 'http://www.terminatormovie.com/', 'The year is 2029. John Connor, leader of the resistance continues the war against the machines. At the Los Angeles offensive, John\'s fears of the unknown future begin to emerge when TECOM spies reveal a new plot by SkyNet that will attack him from both fronts; past and future, and will ultimately change warfare forever.', 202.042635, '2015-06-23', 440603537, 126, 'Released', 'Reset the future', 5.80, 3631, 'https://upload.wikimedia.org/wikipedia/en/b/bc/Terminator_Genisys.JPG'),
(91314, 'Transformers: Age of Extinction', 210000000, 'http://www.transformersmovie.com', 'As humanity picks up the pieces, following the conclusion of \"Transformers: Dark of the Moon,\" Autobots and Decepticons have all but vanished from the face of the planet. However, a group of powerful, ingenious businessman and scientists attempt to learn from past Transformer incursions and push the boundaries of technology beyond what they can control - all while an ancient, powerful Transformer menace sets Earth in his cross-hairs.', 116.840296, '2014-06-25', 1091405097, 165, 'Released', 'This is not war. It\'s extinction.', 5.80, 3095, 'https://upload.wikimedia.org/wikipedia/en/0/0f/Transformers_Age_of_Extinction_poster.jpg'),
(98566, 'Teenage Mutant Ninja Turtles', 125000000, 'http://www.teenagemutantninjaturtlesmovie.com', 'The city needs heroes. Darkness has settled over New York City as Shredder and his evil Foot Clan have an iron grip on everything from the police to the politicians. The future is grim until four unlikely outcast brothers rise from the sewers and discover their destiny as Teenage Mutant Ninja Turtles. The Turtles must work with fearless reporter April and her wise-cracking cameraman Vern Fenwick to save the city and unravel Shredder\'s diabolical plan.', 143.350376, '2014-08-07', 477200000, 101, 'Released', 'Mysterious. Dangerous. Reptilious. You\'ve never seen heroes like this.', 5.80, 2636, 'https://upload.wikimedia.org/wikipedia/en/0/09/Teenage_Mutant_Ninja_Turtles_film_July_2014_poster.jpg'),
(99861, 'Avengers: Age of Ultron', 280000000, 'http://marvel.com/movies/movie/193/avengers_age_of_ultron', 'When Tony Stark tries to jumpstart a dormant peacekeeping program, things go awry and Earth’s Mightiest Heroes are put to the ultimate test as the fate of the planet hangs in the balance. As the villainous Ultron emerges, it is up to The Avengers to stop him from enacting his terrible plans, and soon uneasy alliances and unexpected action pave the way for an epic and unique global adventure.', 134.279229, '2015-04-22', 1405403694, 141, 'Released', 'A New Age Has Come.', 7.30, 6767, 'https://upload.wikimedia.org/wikipedia/en/f/ff/Avengers_Age_of_Ultron_poster.jpg'),
(102382, 'The Amazing Spider-Man 2', 200000000, 'http://www.theamazingspiderman.com', 'For Peter Parker, life is busy. Between taking out the bad guys as Spider-Man and spending time with the person he loves, Gwen Stacy, high school graduation cannot come quickly enough. Peter has not forgotten about the promise he made to Gwen’s father to protect her by staying away, but that is a promise he cannot keep. Things will change for Peter when a new villain, Electro, emerges, an old friend, Harry Osborn, returns, and Peter uncovers new clues about his past.', 89.270217, '2014-04-16', 705717432, 142, 'Released', 'No more secrets.', 6.50, 4179, 'https://upload.wikimedia.org/wikipedia/en/2/24/The_Amazing_Spider-Man_2_poster.jpg'),
(102651, 'Maleficent', 180000000, 'http://movies.disney.com/maleficent', 'The untold story of Disney\'s most iconic villain from the 1959 classic \'Sleeping Beauty\'. A beautiful, pure-hearted young woman, Maleficent has an idyllic life growing up in a peaceable forest kingdom, until one day when an invading army threatens the harmony of the land.  Maleficent rises to be the land\'s fiercest protector, but she ultimately suffers a ruthless betrayal – an act that begins to turn her heart into stone. Bent on revenge, Maleficent faces an epic battle with the invading King\'s successor and, as a result, places a curse upon his newborn infant Aurora. As the child grows, Maleficent realizes that Aurora holds the key to peace in the kingdom - and to Maleficent\'s true happiness as well.', 110.620647, '2014-05-28', 758539785, 97, 'Released', 'Don\'t believe the fairy tale.', 7.00, 4496, 'https://upload.wikimedia.org/wikipedia/en/5/55/Maleficent_poster.jpg'),
(102899, 'Ant-Man', 130000000, 'http://marvel.com/movies/movie/180/ant-man', 'Armed with the astonishing ability to shrink in scale but increase in strength, master thief Scott Lang must embrace his inner-hero and help his mentor, Doctor Hank Pym, protect the secret behind his spectacular Ant-Man suit from a new generation of towering threats. Against seemingly insurmountable obstacles, Pym and Lang must plan and pull off a heist that will save the world.', 120.093610, '2015-07-14', 519311965, 117, 'Released', 'Heroes don\'t get any bigger.', 7.00, 5880, 'https://upload.wikimedia.org/wikipedia/en/1/12/Ant-Man_%28film%29_poster.jpg'),
(118340, 'Guardians of the Galaxy', 170000000, 'http://marvel.com/guardians', 'Light years from Earth, 26 years after being abducted, Peter Quill finds himself the prime target of a manhunt after discovering an orb wanted by Ronan the Accuser.', 481.098624, '2014-07-30', 773328629, 121, 'Released', 'All heroes start somewhere.', 7.90, 9742, 'https://upload.wikimedia.org/wikipedia/en/3/33/Guardians_of_the_Galaxy_%28film%29_poster.jpg'),
(119450, 'Dawn of the Planet of the Apes', 170000000, 'http://www.dawnofapes.com/', 'A group of scientists in San Francisco struggle to stay alive in the aftermath of a plague that is wiping out humanity, while Caesar tries to maintain dominance over his community of intelligent apes.', 243.791743, '2014-06-26', 710644566, 130, 'Released', 'One last chance for peace.', 7.30, 4410, 'https://upload.wikimedia.org/wikipedia/en/7/77/Dawn_of_the_Planet_of_the_Apes.jpg'),
(122917, 'The Hobbit: The Battle of the Five Armies', 250000000, 'http://www.thehobbit.com/', 'Immediately after the events of The Desolation of Smaug, Bilbo and the dwarves try to defend Erebor\'s mountain of treasure from others who claim it: the men of the ruined Laketown and the elves of Mirkwood. Meanwhile an army of Orcs led by Azog the Defiler is marching on Erebor, fueled by the rise of the dark lord Sauron. Dwarves, elves and men must unite, and the hope for Middle-Earth falls into Bilbo\'s hands.', 120.965743, '2014-12-10', 956019788, 144, 'Released', 'Witness the defining chapter of the Middle-Earth saga', 7.10, 4760, 'https://upload.wikimedia.org/wikipedia/en/e/e7/The_Hobbit_-_The_Battle_of_the_Five_Armies.png'),
(127585, 'X-Men: Days of Future Past', 250000000, 'http://www.x-menmovies.com/', 'The ultimate X-Men ensemble fights a war for the survival of the species across two time periods as they join forces with their younger selves in an epic battle that must change the past – to save our future.', 118.078691, '2014-05-15', 747862775, 131, 'Released', 'To save the future, they must alter the past', 7.50, 6032, 'https://upload.wikimedia.org/wikipedia/en/0/0c/X-Men_Days_of_Future_Past_poster.jpg'),
(131631, 'The Hunger Games: Mockingjay - Part 1', 125000000, 'http://www.thehungergames.movie/', 'Katniss Everdeen reluctantly becomes the symbol of a mass rebellion against the autocratic Capitol.', 206.227151, '2014-11-18', 752100229, 123, 'Released', 'Fire burns brighter in the darkness', 6.60, 5584, 'https://upload.wikimedia.org/wikipedia/en/6/63/MockingjayPart1Poster3.jpg'),
(131634, 'The Hunger Games: Mockingjay - Part 2', 160000000, 'http://www.thehungergames.movie/', 'With the nation of Panem in a full scale war, Katniss confronts President Snow in the final showdown. Teamed with a group of her closest friends – including Gale, Finnick, and Peeta – Katniss goes off on a mission with the unit from District 13 as they risk their lives to stage an assassination attempt on President Snow who has become increasingly obsessed with destroying her. The mortal traps, enemies, and moral choices that await Katniss will challenge her more than any arena she faced in The Hunger Games.', 127.284427, '2015-11-18', 653428261, 137, 'Released', 'The fire will burn forever.', 6.60, 3984, 'https://upload.wikimedia.org/wikipedia/en/9/9d/Mockingjay_Part_2_Poster.jpg'),
(135397, 'Jurassic World', 150000000, 'http://www.jurassicworld.com/', 'Twenty-two years after the events of Jurassic Park, Isla Nublar now features a fully functioning dinosaur theme park, Jurassic World, as originally envisioned by John Hammond.', 418.708552, '2015-06-09', 1513528810, 124, 'Released', 'The park is open.', 6.50, 8662, 'https://upload.wikimedia.org/wikipedia/en/6/6e/Jurassic_World_poster.jpg'),
(147441, 'Exodus: Gods and Kings', 140000000, 'http://www.exodusgodsandkings.com/', 'The defiant leader Moses rises up against the Egyptian Pharaoh Ramses, setting 400,000 slaves on a monumental journey of escape from Egypt and its terrifying cycle of deadly plagues.', 101.599427, '2014-12-03', 268031828, 150, 'Released', 'Once brothers, now enemies.', 5.60, 1921, 'https://upload.wikimedia.org/wikipedia/en/c/cd/Exodus2014Poster.jpg'),
(150540, 'Inside Out', 175000000, 'http://movies.disney.com/inside-out', 'Growing up can be a bumpy road, and it\'s no exception for Riley, who is uprooted from her Midwest life when her father starts a new job in San Francisco. Like all of us, Riley is guided by her emotions - Joy, Fear, Anger, Disgust and Sadness. The emotions live in Headquarters, the control center inside Riley\'s mind, where they help advise her through everyday life. As Riley and her emotions struggle to adjust to a new life in San Francisco, turmoil ensues in Headquarters. Although Joy, Riley\'s main and most important emotion, tries to keep things positive, the emotions conflict on how best to navigate a new city, house and school.', 128.655964, '2015-06-09', 857611174, 94, 'Released', 'Meet the little voices inside your head.', 8.00, 6560, 'https://upload.wikimedia.org/wikipedia/en/0/0a/Inside_Out_%282015_film%29_poster.jpg'),
(150689, 'Cinderella', 95000000, 'http://movies.disney.com/cinderella', 'When her father unexpectedly passes away, young Ella finds herself at the mercy of her cruel stepmother and her daughters. Never one to give up hope, Ella\'s fortunes begin to change after meeting a dashing stranger in the woods.', 101.187052, '2015-03-12', 543514353, 105, 'Released', 'Midnight is just the beginning.', 6.70, 2374, 'https://upload.wikimedia.org/wikipedia/en/c/c2/Cinderella_2015_official_poster.jpg'),
(157336, 'Interstellar', 165000000, 'http://www.interstellarmovie.net/', 'Interstellar chronicles the adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage.', 724.247784, '2014-11-05', 675120017, 169, 'Released', 'Mankind was born on Earth. It was never meant to die here.', 8.10, 10867, 'https://upload.wikimedia.org/wikipedia/en/b/bc/Interstellar_film_poster.jpg'),
(157350, 'Divergent', 85000000, 'http://www.thedivergentseries.movie/#divergent', 'In a world divided into factions based on personality types, Tris learns that she\'s been classified as Divergent and won\'t fit in. When she discovers a plot to destroy Divergents, Tris and the mysterious Four must find out what makes Divergents dangerous before it\'s too late.', 80.316463, '2014-03-14', 288747895, 139, 'Released', 'What makes you different makes you dangerous.', 6.90, 4663, 'https://upload.wikimedia.org/wikipedia/en/7/7e/Divergent_film_poster.jpg'),
(158852, 'Tomorrowland', 190000000, 'http://movies.disney.com/tomorrowland', 'Bound by a shared destiny, a bright, optimistic teen bursting with scientific curiosity and a former boy-genius inventor jaded by disillusionment embark on a danger-filled mission to unearth the secrets of an enigmatic place somewhere in time and space that exists in their collective memory as \"Tomorrowland.\"', 130.311355, '2015-05-19', 209154322, 130, 'Released', 'Imagine a world where nothing is impossible.', 6.20, 2846, 'https://upload.wikimedia.org/wikipedia/en/8/80/Tomorrowland_poster.jpg'),
(168259, 'Furious 7', 190000000, 'http://www.furious7.com/', 'Deckard Shaw seeks revenge against Dominic Toretto and his family for his comatose brother.', 102.322217, '2015-04-01', 1506249360, 137, 'Released', 'Vengeance Hits Home', 7.30, 4176, 'https://upload.wikimedia.org/wikipedia/en/b/b8/Furious_7_poster.jpg'),
(177572, 'Big Hero 6', 165000000, 'http://movies.disney.com/big-hero-6', 'The special bond that develops between plus-sized inflatable robot Baymax, and prodigy Hiro Hamada, who team up with a group of friends to form a band of high-tech heroes.', 203.734590, '2014-10-24', 652105443, 102, 'Released', 'From the creators of Wreck-it Ralph and Frozen', 7.80, 6135, 'https://upload.wikimedia.org/wikipedia/en/4/4b/Big_Hero_6_%28film%29_poster.jpg'),
(177677, 'Mission: Impossible - Rogue Nation', 150000000, 'http://www.missionimpossible.com', 'Ethan and team take on their most impossible mission yet, eradicating the Syndicate - an International rogue organization as highly skilled as they are, committed to destroying the IMF.', 114.522237, '2015-07-23', 682330139, 131, 'Released', 'Desperate Times. Desperate Measures.', 7.10, 3224, 'https://upload.wikimedia.org/wikipedia/en/f/fb/Mission_Impossible_Rogue_Nation_poster.jpg'),
(181533, 'Night at the Museum: Secret of the Tomb', 127000000, '', 'When the magic powers of The Tablet of Ahkmenrah begin to die out, Larry Daley (Ben Stiller) spans the globe, uniting favorite and new characters while embarking on an epic quest to save the magic before it is gone forever.', 115.597753, '2014-12-17', 349424282, 97, 'Released', 'One Final Night to Save the Day.', 6.10, 1851, 'https://upload.wikimedia.org/wikipedia/en/0/07/Night_at_the_Museum_Secret_of_the_Tomb_poster.jpg'),
(190859, 'American Sniper', 58800000, 'http://www.americansnipermovie.com', 'U.S. Navy SEAL Chris Kyle takes his sole mission—protect his comrades—to heart and becomes one of the most lethal snipers in American history. His pinpoint accuracy not only saves countless lives but also makes him a prime target of insurgents. Despite grave danger and his struggle to be a good husband and father to his family back in the States, Kyle serves four tours of duty in Iraq. However, when he finally returns home, he finds that he cannot leave the war behind.', 87.534370, '2014-12-11', 542307423, 133, 'Released', 'The most lethal sniper in U.S. history.', 7.40, 4469, 'https://upload.wikimedia.org/wikipedia/en/1/10/American_Sniper_poster.jpg'),
(194662, 'Birdman', 18000000, '', 'A fading actor best known for his portrayal of a popular superhero attempts to mount a comeback by appearing in a Broadway play. As opening night approaches, his attempts to become more altruistic, rebuild his career, and reconnect with friends and family prove more difficult than expected.', 89.811154, '2014-08-27', 103215094, 119, 'Released', 'or (The Unexpected Virtue of Ignorance)', 7.40, 4535, 'https://upload.wikimedia.org/wikipedia/en/6/63/Birdman_poster.png'),
(198184, 'Chappie', 49000000, 'http://www.chappie-movie.com', 'Every child comes into the world full of promise, and none more so than Chappie: he is gifted, special, a prodigy. Like any child, Chappie will come under the influence of his surroundings—some good, some bad—and he will rely on his heart and soul to find his way in the world and become his own man. But there\'s one thing that makes Chappie different from any one else: he is a robot.', 116.700319, '2015-03-04', 104399548, 120, 'Released', 'I am consciousness. I am alive. I am Chappie.', 6.60, 3062, 'https://upload.wikimedia.org/wikipedia/en/7/71/Chappie_poster.jpg'),
(198663, 'The Maze Runner', 34000000, 'http://themazerunnermovie.com/', 'Set in a post-apocalyptic world, young Thomas is deposited in a community of boys after his memory is erased, soon learning they\'re all trapped in a maze that will require him to join forces with fellow \"runners\" for a shot at escape.', 131.815575, '2014-09-10', 348319861, 113, 'Released', 'Run - Remember - Survive', 7.00, 5371, 'https://upload.wikimedia.org/wikipedia/en/b/be/The_Maze_Runner_poster.jpg'),
(205596, 'The Imitation Game', 14000000, 'http://theimitationgamemovie.com/', 'Based on the real life story of legendary cryptanalyst Alan Turing, the film portrays the nail-biting race against time by Turing and his brilliant team of code-breakers at Britain\'s top-secret Government Code and Cypher School at Bletchley Park, during the darkest days of World War II.', 145.364591, '2014-11-14', 233555708, 113, 'Released', 'The true enigma was the man who cracked the code.', 8.00, 5723, 'https://upload.wikimedia.org/wikipedia/en/8/87/The_Imitation_Game_%282014%29.png'),
(206647, 'Spectre', 245000000, 'http://www.sonypictures.com/movies/spectre/', 'A cryptic message from Bond’s past sends him on a trail to uncover a sinister organization. While M battles political forces to keep the secret service alive, Bond peels back the layers of deceit to reveal the terrible truth behind SPECTRE.', 107.376788, '2015-10-26', 880674609, 148, 'Released', 'A Plan No One Escapes', 6.30, 4466, 'https://upload.wikimedia.org/wikipedia/en/b/b9/Spectre_2015_poster.jpg'),
(209112, 'Batman v Superman: Dawn of Justice', 250000000, 'http://www.batmanvsupermandawnofjustice.com/', 'Fearing the actions of a god-like Super Hero left unchecked, Gotham City’s own formidable, forceful vigilante takes on Metropolis’s most revered, modern-day savior, while the world wrestles with what sort of hero it really needs. And with Batman and Superman at war with one another, a new threat quickly arises, putting mankind in greater danger than it’s ever known before.', 155.790452, '2016-03-23', 873260194, 151, 'Released', 'Justice or revenge', 5.70, 7004, 'https://upload.wikimedia.org/wikipedia/en/3/31/Batman_v_Superman_Dawn_of_Justice_poster.jpg'),
(210577, 'Gone Girl', 61000000, 'http://www.gonegirlmovie.com/', 'With his wife\'s disappearance having become the focus of an intense media circus, a man sees the spotlight turned on him when it\'s suspected that he may not be innocent.', 143.041543, '2014-10-01', 369330363, 145, 'Released', 'You don\'t know what you\'ve got \'til it\'s...', 7.90, 5862, 'https://upload.wikimedia.org/wikipedia/en/0/05/Gone_Girl_Poster.jpg'),
(211672, 'Minions', 74000000, 'http://www.minionsmovie.com/', 'Minions Stuart, Kevin and Bob are recruited by Scarlet Overkill, a super-villain who, alongside her inventor husband Herb, hatches a plot to take over the world.', 875.581305, '2015-06-17', 1156730962, 91, 'Released', 'Before Gru, they had a history of bad bosses', 6.40, 4571, 'https://upload.wikimedia.org/wikipedia/en/1/19/Minions_%282015_film%29.jpg'),
(216015, 'Fifty Shades of Grey', 40000000, 'https://www.facebook.com/fiftyshadesofgreymovie', 'When college senior Anastasia Steele steps in for her sick roommate to interview prominent businessman Christian Grey for their campus paper, little does she realize the path her life will take. Christian, as enigmatic as he is rich and powerful, finds himself strangely drawn to Ana, and she to him. Though sexually inexperienced, Ana plunges headlong into an affair -- and learns that Christian\'s true sexual proclivities push the boundaries of pain and pleasure.', 98.755657, '2015-02-11', 571006128, 125, 'Released', 'Are you curious?', 5.20, 3254, 'https://upload.wikimedia.org/wikipedia/en/7/73/Fifty_Shades_of_Grey_poster.jpg'),
(225574, 'Non-Stop', 50000000, '', 'Bill Marks is a burned-out veteran of the Air Marshals service. He views the assignment not as a life-saving duty, but as a desk job in the sky. However, today\'s flight will be no routine trip. Shortly into the transatlantic journey from New York to London, he receives a series of mysterious text messages ordering him to have the government transfer $150 million into a secret account, or a passenger will die every 20 minutes.', 83.295796, '2014-01-26', 222809600, 106, 'Released', 'The hijacking was just the beginning.', 6.80, 2268, 'https://upload.wikimedia.org/wikipedia/en/8/87/Non-Stop2014Poster.jpg'),
(227159, 'Horrible Bosses 2', 42000000, '', 'Dale, Kurt and Nick decide to start their own business but things don\'t go as planned because of a slick investor, prompting the trio to pull off a harebrained and misguided kidnapping scheme.', 82.185281, '2014-11-26', 107670357, 108, 'Released', 'New Crime. Same Tools.', 6.10, 1536, 'https://upload.wikimedia.org/wikipedia/en/6/6b/Horrible_Bosses_2.jpg'),
(228150, 'Fury', 68000000, '', 'Last months of World War II in April 1945. As the Allies make their final push in the European Theater, a battle-hardened U.S. Army sergeant in the 2nd Armored Division named Wardaddy commands a Sherman tank called \"Fury\" and its five-man crew on a deadly mission behind enemy lines. Outnumbered and outgunned, Wardaddy and his men face overwhelming odds in their heroic attempts to strike at the heart of Nazi Germany.', 139.575085, '2014-10-15', 211817906, 135, 'Released', 'War never ends quietly.', 7.40, 3946, 'https://upload.wikimedia.org/wikipedia/en/1/17/Fury_2014_poster.jpg'),
(238636, 'The Purge: Anarchy', 9000000, '', 'Three groups of people are trying to survive Purge Night, when their stories intertwine and are left stranded in The Purge trying to survive the chaos and violence that occurs.', 82.975841, '2014-07-17', 108782847, 104, 'Released', 'Welcome to America, where one night a year, all crime Is legal.', 6.60, 1954, 'https://upload.wikimedia.org/wikipedia/en/2/29/The_Purge_%E2%80%93_Anarchy_Poster.jpg'),
(240832, 'Lucy', 40000000, 'http://lucymovie.com/', 'A woman, accidentally caught in a dark deal, turns the tables on her captors and transforms into a merciless warrior evolved beyond human logic.', 115.241998, '2014-07-14', 126546825, 89, 'Released', 'The average person uses 10% of their brain capacity. Imagine what she could do with 100%.', 6.30, 5878, 'https://upload.wikimedia.org/wikipedia/en/1/14/Lucy_%282014_film%29_poster.jpg'),
(242582, 'Nightcrawler', 8500000, 'http://nightcrawlerfilm.com/', 'When Lou Bloom, desperate for work, muscles into the world of L.A. crime journalism, he blurs the line between observer and participant to become the star of his own story. Aiding him in his effort is Nina, a TV-news veteran.', 89.095538, '2014-10-23', 38697217, 117, 'Released', 'The city shines brightest at night', 7.60, 3395, 'https://upload.wikimedia.org/wikipedia/en/d/d4/Nightcrawlerfilm.jpg'),
(244786, 'Whiplash', 3300000, 'http://sonyclassics.com/whiplash/', 'Under the direction of a ruthless instructor, a talented young drummer begins to pursue perfection at any cost, even his humanity.', 192.528841, '2014-10-10', 13092000, 105, 'Released', 'The road to greatness can take you to the edge.', 8.30, 4254, 'https://upload.wikimedia.org/wikipedia/en/0/01/Whiplash_poster.jpg'),
(246655, 'X-Men: Apocalypse', 178000000, 'http://www.foxmovies.com/movies/x-men-apocalypse', 'After the re-emergence of the world\'s first mutant, world-destroyer Apocalypse, the X-Men must unite to defeat his extinction level plan.', 139.272042, '2016-05-18', 543934787, 144, 'Released', 'Only the strong will survive', 6.40, 4721, 'https://upload.wikimedia.org/wikipedia/en/0/04/X-Men_-_Apocalypse.jpg'),
(254128, 'San Andreas', 110000000, 'http://www.sanandreasmovie.com/', 'In the aftermath of a massive earthquake in California, a rescue-chopper pilot makes a dangerous journey across the state in order to rescue his estranged daughter.', 100.412364, '2015-05-27', 470490832, 114, 'Released', 'A rescue pilot survived an earthquake, this is what happens next', 6.00, 2968, 'https://upload.wikimedia.org/wikipedia/en/3/38/San_Andreas_poster.jpg'),
(257344, 'Pixels', 88000000, 'http://www.pixels-movie.com/', 'Video game experts are recruited by the military to fight 1980s-era video game characters who\'ve attacked New York.', 140.849495, '2015-07-16', 243637091, 105, 'Released', 'Game On.', 5.60, 2513, 'https://upload.wikimedia.org/wikipedia/en/f/f0/PixelsOfficialPoster.jpg'),
(260346, 'Taken 3', 48000000, 'http://www.taken3movie.com/', 'Ex-government operative Bryan Mills finds his life is shattered when he\'s falsely accused of a murder that hits close to home. As he\'s pursued by a savvy police inspector, Mills employs his particular set of skills to track the real killer and exact his unique brand of justice.', 88.844777, '2014-12-16', 325771424, 109, 'Released', 'It Ends Here', 6.10, 2200, 'https://upload.wikimedia.org/wikipedia/en/6/6f/Taken_3_poster.jpg'),
(262500, 'Insurgent', 110000000, 'http://www.thedivergentseries.movie/#insurgent', 'Beatrice Prior must confront her inner demons and continue her fight against a powerful alliance which threatens to tear her society apart.', 103.718387, '2015-03-18', 295238201, 119, 'Released', 'One Choice Can Destroy You', 6.20, 3829, 'https://upload.wikimedia.org/wikipedia/en/a/af/Insurgent_poster.jpg'),
(262504, 'Allegiant', 110000000, 'http://www.thedivergentseries.movie/#allegiant', 'Beatrice Prior and Tobias Eaton venture into the world outside of the fence and are taken into protective custody by a mysterious agency known as the Bureau of Genetic Welfare.', 86.105615, '2016-03-09', 179246868, 121, 'Released', 'Break the boundaries of your world', 5.90, 1998, 'https://upload.wikimedia.org/wikipedia/en/f/f8/Allegiantfilmposter.jpg'),
(264660, 'Ex Machina', 15000000, 'http://exmachina-movie.com/', 'Caleb, a 26 year old coder at the world\'s largest internet company, wins a competition to spend a week at a private mountain retreat belonging to Nathan, the reclusive CEO of the company. But when Caleb arrives at the remote location he finds that he will have to participate in a strange and fascinating experiment in which he must interact with the world\'s first true artificial intelligence, housed in the body of a beautiful robot girl.', 95.130041, '2015-01-21', 36869414, 108, 'Released', 'There is nothing more human than the will to survive', 7.60, 4737, 'https://upload.wikimedia.org/wikipedia/en/b/ba/Ex-machina-uk-poster.jpg'),
(270303, 'It Follows', 2000000, '', 'For 19-year-old Jay, fall should be about school, boys and weekends out at the lake. But a seemingly innocent physical encounter turns sour and gives her the inescapable sense that someone, or something, is following her. Faced with this burden, Jay and her teenage friends must find a way to escape the horror that seems to be only a few steps behind.', 100.876794, '2015-02-04', 14674076, 100, 'Released', 'It doesn\'t think, it doesn\'t feel, it doesn\'t give up', 6.60, 1832, 'https://upload.wikimedia.org/wikipedia/en/9/9e/It_Follows_%28poster%29.jpg'),
(270946, 'Penguins of Madagascar', 132000000, '', 'Skipper, Kowalski, Rico and Private join forces with undercover organization The North Wind to stop the villainous Dr. Octavius Brine from destroying the world as we know it.', 84.366984, '2014-11-22', 373552094, 92, 'Released', 'The Movie Event That Will Blow Their Cover', 6.50, 1346, 'https://upload.wikimedia.org/wikipedia/en/5/5f/Penguins_of_Madagascar_poster.jpg'),
(271110, 'Captain America: Civil War', 250000000, 'http://marvel.com/captainamericapremiere', 'Following the events of Age of Ultron, the collective governments of the world pass an act designed to regulate all superhuman activity. This polarizes opinion amongst the Avengers, causing two factions to side with Iron Man or Captain America, which causes an epic battle between former allies.', 198.372395, '2016-04-27', 1153304495, 147, 'Released', 'Divided We Fall', 7.10, 7241, 'https://upload.wikimedia.org/wikipedia/en/5/53/Captain_America_Civil_War_poster.jpg'),
(278927, 'The Jungle Book', 175000000, 'http://movies.disney.com/the-jungle-book-2016', 'After a threat from the tiger Shere Khan forces him to flee the jungle, a man-cub named Mowgli embarks on a journey of self discovery with the help of panther, Bagheera, and free spirited bear, Baloo.', 94.199316, '2016-04-07', 966550600, 106, 'Released', '', 6.70, 2892, 'https://upload.wikimedia.org/wikipedia/en/a/a4/The_Jungle_Book_%282016%29.jpg'),
(281957, 'The Revenant', 135000000, 'http://www.foxmovies.com/movies/the-revenant', 'In the 1820s, a frontiersman, Hugh Glass, sets out on a path of vengeance against those who left him for dead after a bear mauling.', 100.635882, '2015-12-25', 532950503, 156, 'Released', '(n. One who has returned, as if from the dead.)', 7.30, 6396, 'https://upload.wikimedia.org/wikipedia/en/b/b6/The_Revenant_2015_film_poster.jpg'),
(286217, 'The Martian', 108000000, 'http://www.foxmovies.com/movies/the-martian', 'During a manned mission to Mars, Astronaut Mark Watney is presumed dead after a fierce storm and left behind by his crew. But Watney has survived and finds himself stranded and alone on the hostile planet. With only meager supplies, he must draw upon his ingenuity, wit and spirit to subsist and find a way to signal to Earth that he is alive.', 167.932870, '2015-09-30', 630161890, 141, 'Released', 'Bring Him Home', 7.60, 7268, 'https://upload.wikimedia.org/wikipedia/en/c/cd/The_Martian_film_poster.jpg'),
(293660, 'Deadpool', 58000000, 'http://www.foxmovies.com/movies/deadpool', 'Deadpool tells the origin story of former Special Forces operative turned mercenary Wade Wilson, who after being subjected to a rogue experiment that leaves him with accelerated healing powers, adopts the alter ego Deadpool. Armed with his new abilities and a dark, twisted sense of humor, Deadpool hunts down the man who nearly destroyed his life.', 514.569956, '2016-02-09', 783112979, 108, 'Released', 'Witness the beginning of a happy ending', 7.40, 10995, 'https://upload.wikimedia.org/wikipedia/en/2/23/Deadpool_%282016_poster%29.png'),
(293863, 'The Age of Adaline', 25000000, 'http://theageofadalinemovie.com', 'After 29-year-old Adaline recovers from a nearly lethal accident, she inexplicably stops growing older. As the years stretch on and on, Adaline keeps her secret to herself  until she meets a man who changes her life.', 82.052056, '2015-04-16', 65663276, 112, 'Released', 'Love is timeless.', 7.40, 1990, 'https://upload.wikimedia.org/wikipedia/en/3/33/The_Age_of_Adaline_film_poster.png'),
(294254, 'Maze Runner: The Scorch Trials', 61000000, 'http://mazerunnermovies.com', 'Thomas and his fellow Gladers face their greatest challenge yet: searching for clues about the mysterious and powerful organization known as WCKD. Their journey takes them to the Scorch, a desolate landscape filled with unimaginable obstacles. Teaming up with resistance fighters, the Gladers take on WCKD’s vastly superior forces and uncover its shocking plans for them all.', 113.161483, '2015-09-09', 311256926, 132, 'Released', 'The Maze Was Just the Beginning.', 6.40, 3040, 'https://upload.wikimedia.org/wikipedia/en/d/d6/Maze-Runner-The-Scorch-Trials-Poster.jpg'),
(297761, 'Suicide Squad', 175000000, 'http://www.suicidesquad.com/', 'From DC Comics comes the Suicide Squad, an antihero team of incarcerated supervillains who act as deniable assets for the United States government, undertaking high-risk black ops missions in exchange for commuted prison sentences.', 90.237920, '2016-08-02', 745000000, 123, 'Released', 'Worst Heroes Ever', 5.90, 7458, 'https://upload.wikimedia.org/wikipedia/en/5/5c/Suicide_Squad_%282016_film%29_poster.png');

-- --------------------------------------------------------

--
-- Table structure for table `movie_cast`
--

CREATE TABLE `movie_cast` (
  `movie_id` int DEFAULT NULL,
  `person_id` int DEFAULT NULL,
  `character_name` varchar(400) DEFAULT NULL,
  `gender_id` int DEFAULT NULL,
  `cast_order` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

--
-- Dumping data for table `movie_cast`
--

INSERT INTO `movie_cast` (`movie_id`, `person_id`, `character_name`, `gender_id`, `cast_order`) VALUES
(189, 2295, 'Marv', 2, 0),
(189, 56731, 'Nancy', 1, 1),
(189, 16851, 'Dwight', 2, 2),
(189, 24045, 'Johnny', 2, 3),
(189, 5916, 'Gail', 1, 4),
(206647, 8784, 'James Bond', 2, 0),
(206647, 27319, 'Blofeld', 2, 1),
(206647, 121529, 'Madeleine', 1, 2),
(206647, 5469, 'M', 2, 3),
(206647, 28782, 'Lucia', 1, 4),
(99861, 3223, 'Tony Stark / Iron Man', 2, 0),
(99861, 74568, 'Thor Odinson', 2, 1),
(99861, 103, 'Bruce Banner / Hulk', 2, 2),
(99861, 16828, 'Steve Rogers / Captain America', 2, 3),
(99861, 1245, 'Natasha Romanoff / Black Widow', 1, 4),
(209112, 880, 'Bruce Wayne / Batman', 2, 0),
(209112, 73968, 'Clark Kent / Superman', 2, 1),
(209112, 90633, 'Diana Prince / Wonder Woman', 1, 2),
(209112, 9273, 'Lois Lane', 1, 3),
(209112, 44735, 'Lex Luthor', 2, 4),
(122917, 7060, 'Bilbo Baggins', 2, 0),
(122917, 1327, 'Gandalf', 2, 1),
(122917, 30315, 'Thorin Oakenshield', 2, 2),
(122917, 25136, 'Balin', 2, 3),
(122917, 95047, 'Dwalin', 2, 4),
(271110, 16828, 'Steve Rogers / Captain America', 2, 0),
(271110, 3223, 'Tony Stark / Iron Man', 2, 1),
(271110, 1245, 'Natasha Romanoff / Black Widow', 1, 2),
(271110, 60898, 'Bucky Barnes / Winter Soldier', 2, 3),
(271110, 53650, 'Sam Wilson / Falcon', 2, 4),
(135397, 73457, 'Owen Grady', 2, 0),
(135397, 18997, 'Claire Dearing', 1, 1),
(135397, 76793, 'Simon Masrani', 2, 2),
(135397, 7132, 'Vic Hoskins', 2, 3),
(135397, 1108907, 'Zach Mitchell', 2, 4),
(91314, 13240, 'Cade Yeager', 2, 0),
(91314, 2283, 'Joshua', 2, 1),
(91314, 7090, 'Harold Attinger', 2, 2),
(91314, 61186, 'Tessa Yeager', 1, 3),
(91314, 1007683, 'Shane', 2, 4),
(102382, 37625, 'Peter Parker / Spider-Man', 2, 0),
(102382, 54693, 'Gwen Stacy', 1, 1),
(102382, 134, 'Max Dillon / Electro', 2, 2),
(102382, 122889, 'Harry Osborn / Green Goblin', 2, 3),
(102382, 55152, 'Richard Parker', 2, 4),
(168259, 12835, 'Dominic Toretto', 2, 0),
(168259, 8167, 'Brian O\'Conner', 2, 1),
(168259, 18918, 'Hobbs', 2, 2),
(168259, 17647, 'Letty', 1, 3),
(168259, 8169, 'Roman', 2, 4),
(127585, 6968, 'Logan / Wolverine', 2, 0),
(127585, 5530, 'Charles Xavier / Professor X (Young)', 2, 1),
(127585, 17288, 'Erik Lehnsherr / Magneto (Young)', 2, 2),
(127585, 72129, 'Raven Darkholme / Mystique', 1, 3),
(127585, 4587, 'Ororo Munroe / Storm', 1, 4),
(76757, 18973, 'Jupiter Jones', 1, 0),
(76757, 38673, 'Caine Wise', 2, 1),
(76757, 48, 'Stinger Apini', 2, 2),
(76757, 37632, 'Balem Abrasax', 2, 3),
(76757, 230680, 'Titus Abrasax', 2, 4),
(246655, 5530, 'Professor Charles Xavier', 2, 0),
(246655, 17288, 'Erik Lehnsherr / Magneto', 2, 1),
(246655, 72129, 'Raven Darkholme / Mystique', 1, 2),
(246655, 3292, 'Hank McCoy / Beast', 2, 3),
(246655, 25072, 'En Sabah Nur / Apocalypse', 2, 4),
(297761, 2888, 'Floyd Lawton / Deadshot', 2, 0),
(297761, 234352, 'Harleen Quinzel / Harley Quinn', 1, 1),
(297761, 92404, 'Rick Flag', 2, 2),
(297761, 19492, 'Amanda Waller', 1, 3),
(297761, 7499, 'The Joker', 2, 4),
(150540, 56322, 'Joy (voice)', 1, 0),
(150540, 169200, 'Sadness (voice)', 1, 1),
(150540, 21125, 'Bing Bong (voice)', 2, 2),
(150540, 19278, 'Fear (voice)', 2, 3),
(150540, 59258, 'Anger (voice)', 2, 4),
(278927, 1414734, 'Mowgli', 2, 0),
(278927, 1532, 'Baloo (voice)', 2, 1),
(278927, 2282, 'Bagheera (voice)', 2, 2),
(278927, 17605, 'Shere Khan (voice)', 2, 3),
(278927, 1245, 'Kaa (voice)', 1, 4),
(102651, 11701, 'Maleficent', 1, 0),
(102651, 18050, 'Princess Aurora', 1, 1),
(102651, 82191, 'Stefan', 2, 2),
(102651, 32987, 'Diaval', 2, 3),
(102651, 36594, 'Thistletwit', 1, 4),
(119450, 1333, 'Caesar', 2, 0),
(119450, 76512, 'Malcolm', 2, 1),
(119450, 64, 'Dreyfus', 2, 2),
(119450, 41292, 'Ellie', 1, 3),
(119450, 20286, 'Koba', 2, 4),
(158852, 52018, 'Casey Newton', 1, 0),
(158852, 1461, 'Frank Walker', 2, 1),
(158852, 1055230, 'Athena', 1, 2),
(158852, 965224, 'Young Frank Walker', 2, 3),
(158852, 41419, 'David Nix', 2, 4),
(177572, 66580, 'Baymax (voice)', 2, 0),
(177572, 515510, 'Hiro Hamada (voice)', 2, 1),
(177572, 82093, 'Tadashi Hamada (voice)', 2, 2),
(177572, 51990, 'Fred (voice)', 2, 3),
(177572, 78324, 'GoGo Tomago (voice)', 1, 4),
(118340, 73457, 'Peter Quill / Star-Lord', 2, 0),
(118340, 8691, 'Gamora', 1, 1),
(118340, 543530, 'Drax the Destroyer', 2, 2),
(118340, 12835, 'Groot (voice)', 2, 3),
(118340, 51329, 'Rocket  Raccoon (voice)', 2, 4),
(157336, 10297, 'Joseph Cooper', 2, 0),
(157336, 83002, 'Murph Cooper', 1, 1),
(157336, 1813, 'Dr. Amelia Brand', 1, 2),
(157336, 3895, 'Professor John Brand', 2, 3),
(157336, 1893, 'Tom Cooper', 2, 4),
(131634, 72129, 'Katniss Everdeen', 1, 0),
(131634, 27972, 'Peeta Mellark', 2, 1),
(131634, 96066, 'Gale Hawthorne', 2, 2),
(131634, 57755, 'Haymitch Abernathy', 2, 3),
(131634, 9281, 'Effie Trinket', 1, 4),
(87101, 1100, 'The Terminator', 2, 0),
(87101, 76512, 'John Connor', 2, 1),
(87101, 1223786, 'Sarah Connor', 1, 2),
(87101, 224181, 'Kyle Reese', 2, 3),
(87101, 18999, 'Detective O\'Brien', 2, 4),
(76341, 2524, 'Max Rockatansky', 2, 0),
(76341, 6885, 'Imperator Furiosa', 1, 1),
(76341, 3292, 'Nux', 2, 2),
(76341, 26060, 'Immortan Joe', 2, 3),
(76341, 1056053, 'Slit', 2, 4),
(177677, 500, 'Ethan Hunt', 2, 0),
(177677, 933238, 'Ilsa Faust', 1, 1),
(177677, 11108, 'Benji Dunn', 2, 2),
(177677, 17604, 'William Brandt', 2, 3),
(177677, 10182, 'Luther Stickell', 2, 4),
(147441, 3894, 'Moses', 2, 0),
(147441, 33192, 'Ramses II', 2, 1),
(147441, 1241, 'Sethos I', 2, 2),
(147441, 84497, 'Joshua', 2, 3),
(147441, 77335, 'Viceroy Hegep', 2, 4),
(82702, 449, 'Hiccup (voice)', 2, 0),
(82702, 17276, 'Stoick the Vast (voice)', 2, 1),
(82702, 41091, 'Ruffnut (voice)', 1, 2),
(82702, 21007, 'Snotlout (voice)', 2, 3),
(82702, 112, 'Valka (voice)', 1, 4),
(281957, 6193, 'Hugh Glass', 2, 0),
(281957, 2524, 'John Fitzgerald', 2, 1),
(281957, 93491, 'Jim Bridger', 2, 2),
(281957, 93210, 'Captain Andrew Henry', 2, 3),
(281957, 220448, 'Anderson', 2, 4),
(270946, 18864, 'Skipper (voice)', 2, 0),
(270946, 12098, 'Kowalski (voice)', 2, 1),
(270946, 12097, 'Private (voice)', 2, 2),
(270946, 12080, 'Rico (voice)', 2, 3),
(270946, 6949, 'Dave (voice)', 2, 4),
(102899, 22226, 'Scott Lang / Ant-Man', 2, 0),
(102899, 3392, 'Dr. Hank Pym', 2, 1),
(102899, 19034, 'Hope van Dyne', 1, 2),
(102899, 74541, 'Darren Cross / Yellowjacket', 2, 3),
(102899, 21127, 'Paxton', 2, 4),
(181533, 7399, 'Larry Daley', 2, 0),
(181533, 17838, 'Ahkmenrah', 2, 1),
(181533, 221581, 'Tilly', 1, 2),
(181533, 2157, 'Theodore Roosevelt', 2, 3),
(181533, 887, 'Jedediah Smith', 2, 4),
(131631, 72129, 'Katniss Everdeen', 1, 0),
(131631, 27972, 'Peeta Mellark', 2, 1),
(131631, 96066, 'Gale Hawthorne', 2, 2),
(131631, 57755, 'Haymitch Abernathy', 2, 3),
(131631, 55636, 'President Snow', 2, 4),
(98566, 19537, 'April O\'Neil', 1, 0),
(98566, 21200, 'Vernon Fenwick', 2, 1),
(98566, 886, 'Eric Sacks', 2, 2),
(98566, 64295, 'Raphael', 2, 3),
(98566, 80352, 'Michelangelo', 2, 4),
(254128, 18918, 'Ray Gaines', 2, 0),
(254128, 109513, 'Blake Gaines', 1, 1),
(254128, 17832, 'Emma Gaines', 1, 2),
(254128, 65524, 'Daniel Reddick', 2, 3),
(254128, 128645, 'Serena Johnson', 1, 4),
(262500, 94185, 'Beatrice Tris Prior', 1, 0),
(262500, 587020, 'Tobias Four Eaton', 2, 1),
(262500, 204, 'Jeanine Matthews', 1, 2),
(262500, 1159982, 'Caleb Prior', 2, 3),
(262500, 996701, 'Peter Hayes', 2, 4),
(262504, 94185, 'Beatrice Tris Prior', 1, 0),
(262504, 587020, 'Tobias Four Eaton', 2, 1),
(262504, 37153, 'Christina', 1, 2),
(262504, 996701, 'Peter Hayes', 2, 3),
(262504, 3489, 'Evelyn Johnson-Eaton', 1, 4),
(286217, 1892, 'Mark Watney', 2, 0),
(286217, 83002, 'Melissa Lewis', 1, 1),
(286217, 41091, 'Annie Montrose', 1, 2),
(286217, 8447, 'Teddy Sanders', 2, 3),
(286217, 454, 'Rick Martinez', 2, 4),
(150689, 1016168, 'Cinderella', 1, 0),
(150689, 112, 'Lady Tremaine', 1, 1),
(150689, 512991, 'Prince Kit Charming', 2, 2),
(150689, 1283, 'Fairy Godmother', 1, 3),
(150689, 1640, 'Grand Duke', 2, 4),
(257344, 19292, 'Sam Brenner', 2, 0),
(257344, 11705, 'Violet Van Patten', 1, 1),
(257344, 22970, 'Eddie Plant', 2, 2),
(257344, 54415, 'Ludlow Lamonsoff', 2, 3),
(257344, 32895, 'President Will Cooper', 2, 4),
(157350, 94185, 'Beatrice Tris Prior', 1, 0),
(157350, 587020, 'Tobias Four Eaton', 2, 1),
(157350, 204, 'Jeanine Matthews', 1, 2),
(157350, 996701, 'Peter Hayes', 2, 3),
(157350, 56614, 'Marcus Eaton', 2, 4),
(228150, 287, 'Don \'Wardaddy\' Collier', 2, 0),
(228150, 10959, 'Boyd \'Bible\' Swan', 2, 1),
(228150, 33235, 'Norman Ellison', 2, 2),
(228150, 454, 'Trini \'Gordo\' Garcia', 2, 3),
(228150, 19498, 'Grady \'Coon-Ass\' Travis', 2, 4),
(211672, 18277, 'Scarlet Overkill (voice)', 1, 0),
(211672, 65717, 'Herb Overkill (voice)', 2, 1),
(211672, 2232, 'Walter Nelson (voice)', 2, 2),
(211672, 19, 'Madge Nelson (voice)', 1, 3),
(211672, 4581, 'Professor Flux / Tower Guard (voice)', 2, 4),
(210577, 880, 'Nick Dunne', 2, 0),
(210577, 10882, 'Amy Dunne', 1, 1),
(210577, 1308445, 'Margo Dunne', 1, 2),
(210577, 41686, 'Desi Collins', 2, 3),
(210577, 80602, 'Tanner Bolt', 2, 4),
(294254, 527393, 'Thomas', 2, 0),
(294254, 115150, 'Teresa Agnes', 1, 1),
(294254, 25663, 'Newt', 2, 2),
(294254, 4808, 'Jorge', 2, 3),
(294254, 49735, 'Janson', 2, 4),
(293660, 10859, 'Wade Wilson / Deadpool', 2, 0),
(293660, 54882, 'Vanessa Carlysle / Copycat', 1, 1),
(293660, 1047649, 'Francis Freeman / Ajax', 2, 2),
(293660, 51990, 'Jack Weasel Hammer', 2, 3),
(293660, 78452, 'Christina / Angel Dust', 1, 4),
(190859, 51329, 'Chris Kyle', 2, 0),
(190859, 23459, 'Taya Renae Kyle', 1, 1),
(190859, 59219, 'Goat - Winston', 0, 2),
(190859, 1530518, 'Young Chris Kyle', 0, 3),
(190859, 163139, 'Wayne Kyle', 2, 4),
(225574, 3896, 'Bill Marks', 2, 0),
(225574, 1231, 'Jen Summers', 1, 1),
(225574, 59233, 'Tom Bowen', 2, 2),
(225574, 70904, 'Nancy', 1, 3),
(225574, 77277, 'Zack White', 2, 4),
(198184, 82191, 'Chappie', 2, 0),
(198184, 76788, 'Deon Wilson', 2, 1),
(198184, 985041, 'Ninja', 0, 2),
(198184, 985040, 'Yo-Landi', 1, 3),
(198184, 20191, 'Yankie (Amerika)', 0, 4),
(260346, 3896, 'Bryan Mills', 2, 0),
(260346, 2178, 'Inspector Frank Dotzler', 2, 1),
(260346, 11825, 'Kim Mills', 1, 2),
(260346, 10696, 'Lenore Mills - St. John', 1, 3),
(260346, 15336, 'Stuart St. John', 2, 4),
(240832, 1245, 'Lucy Miller', 1, 0),
(240832, 192, 'Professor Samuel Norman', 2, 1),
(240832, 64880, 'Mr. Jang', 2, 2),
(240832, 2960, 'Pierre Del Rio', 2, 3),
(240832, 7031, 'The Limey', 2, 4),
(216015, 118545, 'Anastasia Steele', 1, 0),
(216015, 1254583, 'Christian Grey', 2, 1),
(216015, 49971, 'Carla Wilks', 1, 2),
(216015, 222130, 'Kate Kavanagh', 1, 3),
(216015, 59251, 'Jose Rodriguez', 2, 4),
(227159, 23532, 'Nick Hendricks', 2, 0),
(227159, 58224, 'Kurt Buckman', 2, 1),
(227159, 95101, 'Dale Arbus', 2, 2),
(227159, 4491, 'Dr. Julia Harris, D.D.S.', 1, 3),
(227159, 1979, 'Dave Harken', 2, 4),
(198663, 527393, 'Thomas', 2, 0),
(198663, 1310760, 'Minho', 2, 1),
(198663, 115150, 'Teresa Agnes', 1, 2),
(198663, 78062, 'Alby', 2, 3),
(198663, 1389339, 'Chuck', 2, 4),
(293863, 59175, 'Adaline Bowman', 1, 0),
(293863, 91520, 'Ellis Jones', 2, 1),
(293863, 3, 'William Jones', 2, 2),
(293863, 9560, 'Flemming', 1, 3),
(293863, 1907, 'Kathy Jones', 1, 4),
(194662, 2232, 'Riggan', 2, 0),
(194662, 54693, 'Sam', 1, 1),
(194662, 58225, 'Jake', 2, 2),
(194662, 3489, 'Lesley', 1, 3),
(194662, 819, 'Mike', 2, 4),
(205596, 71580, 'Alan Turing', 2, 0),
(205596, 116, 'Joan Clarke', 1, 1),
(205596, 1247, 'Hugh Alexander', 2, 2),
(205596, 139549, 'Detective Robert Nock', 2, 3),
(205596, 85718, 'John Cairncross', 2, 4),
(264660, 93210, 'Caleb Smith', 2, 0),
(264660, 227454, 'Ava', 1, 1),
(264660, 25072, 'Nathan Bateman', 2, 2),
(264660, 1457238, 'Kyoko', 1, 3),
(264660, 17199, 'Jay', 0, 4),
(238636, 81685, 'Leo Barnes', 2, 0),
(238636, 37158, 'Eva Sanchez', 1, 1),
(238636, 70303, 'Shane', 2, 2),
(238636, 31168, 'Liz', 1, 3),
(238636, 1208406, 'Cali Sanchez', 1, 4),
(242582, 131, 'Louis Bloom', 2, 0),
(242582, 14343, 'Nina Romina', 1, 1),
(242582, 53240, 'Rick', 2, 2),
(242582, 2053, 'Joe Loder', 2, 3),
(242582, 97604, 'Frank Kruse', 2, 4),
(244786, 996701, 'Andrew Neimann', 2, 0),
(244786, 18999, 'Terence Fletcher', 2, 1),
(244786, 129104, 'Nicole', 1, 2),
(244786, 970216, 'Ryan', 2, 3),
(244786, 223012, 'Travis', 2, 4),
(270303, 1094091, 'Jay Height', 1, 0),
(270303, 132712, 'Paul', 2, 1),
(270303, 1172147, 'Greg Hannigan', 0, 2),
(270303, 133980, 'Hugh', 2, 3),
(270303, 1210610, 'Yara', 1, 4);

-- --------------------------------------------------------

--
-- Table structure for table `movie_company`
--

CREATE TABLE `movie_company` (
  `movie_id` int DEFAULT NULL,
  `company_id` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

--
-- Dumping data for table `movie_company`
--

INSERT INTO `movie_company` (`movie_id`, `company_id`) VALUES
(189, 10807),
(189, 11005),
(189, 11006),
(189, 13241),
(189, 14),
(189, 29076),
(189, 41658),
(76341, 2537),
(76341, 6194),
(76341, 79),
(76757, 444),
(76757, 450),
(76757, 6194),
(76757, 79),
(82702, 20154),
(82702, 521),
(87101, 13184),
(87101, 4),
(87101, 82819),
(91314, 11413),
(91314, 22826),
(91314, 2481),
(91314, 38833),
(91314, 4),
(91314, 435),
(91314, 56),
(91314, 76043),
(98566, 2348),
(98566, 2481),
(98566, 4),
(99861, 15357),
(99861, 420),
(99861, 76043),
(102382, 19551),
(102382, 31828),
(102382, 5),
(102382, 53462),
(102651, 16314),
(102651, 2),
(102651, 3036),
(102899, 420),
(118340, 20478),
(118340, 420),
(118340, 54850),
(118340, 76043),
(119450, 22213),
(119450, 290),
(119450, 7076),
(122917, 11),
(122917, 12),
(122917, 174),
(122917, 7413),
(122917, 8411),
(127585, 22213),
(127585, 306),
(127585, 37336),
(127585, 431),
(127585, 7505),
(127585, 76043),
(127585, 9168),
(131631, 1632),
(131631, 5420),
(131634, 1632),
(131634, 264),
(131634, 5420),
(135397, 13),
(135397, 3341),
(135397, 56),
(135397, 6452),
(135397, 923),
(147441, 1645),
(147441, 20656),
(147441, 52184),
(147441, 7076),
(150540, 2),
(150540, 3),
(150689, 2),
(150689, 28788),
(150689, 46339),
(150689, 47706),
(157336, 13769),
(157336, 4),
(157336, 6194),
(157336, 923),
(157336, 9996),
(157350, 14440),
(157350, 491),
(158852, 2),
(158852, 20656),
(158852, 59778),
(168259, 33),
(168259, 333),
(168259, 3341),
(168259, 40890),
(168259, 6452),
(168259, 7154),
(168259, 86352),
(168259, 86655),
(168259, 87857),
(168259, 87858),
(177572, 2),
(177572, 6125),
(177677, 11413),
(177677, 11461),
(177677, 21777),
(177677, 4),
(177677, 6277),
(177677, 69484),
(177677, 69485),
(181533, 20478),
(181533, 22213),
(181533, 2575),
(181533, 306),
(181533, 436),
(190859, 171),
(190859, 41624),
(190859, 57408),
(190859, 57409),
(190859, 6194),
(190859, 79),
(194662, 10104),
(194662, 22213),
(194662, 47169),
(194662, 52660),
(194662, 9015),
(198184, 18209),
(198184, 2531),
(198184, 28788),
(198184, 31076),
(198184, 34034),
(198184, 5),
(198184, 53638),
(198184, 7431),
(198663, 12292),
(198663, 22213),
(198663, 290),
(198663, 306),
(198663, 3672),
(198663, 8569),
(205596, 22146),
(205596, 38145),
(206647, 10761),
(206647, 5),
(206647, 69434),
(209112, 41624),
(209112, 429),
(209112, 507),
(209112, 6194),
(209112, 9993),
(209112, 9995),
(210577, 10104),
(210577, 15829),
(210577, 22213),
(210577, 306),
(210577, 508),
(210577, 60682),
(211672, 33),
(211672, 6704),
(216015, 10146),
(216015, 11801),
(216015, 27551),
(225574, 1885),
(225574, 20664),
(225574, 22123),
(225574, 26387),
(225574, 3823),
(225574, 5358),
(225574, 694),
(227159, 12),
(227159, 28732),
(227159, 6363),
(228150, 11029),
(228150, 16312),
(228150, 34034),
(228150, 39649),
(228150, 47169),
(228150, 5),
(238636, 2481),
(238636, 3172),
(238636, 33),
(238636, 47354),
(238636, 729),
(240832, 23616),
(240832, 33),
(240832, 3823),
(240832, 5358),
(240832, 6896),
(242582, 2266),
(242582, 24049),
(244786, 2266),
(244786, 3172),
(244786, 32157),
(246655, 22213),
(246655, 306),
(246655, 431),
(246655, 7505),
(246655, 78091),
(246655, 9168),
(254128, 12),
(254128, 34081),
(254128, 6194),
(254128, 79),
(257344, 2608),
(257344, 5),
(260346, 10611),
(260346, 1115),
(260346, 11261),
(260346, 22213),
(260346, 306),
(260346, 5358),
(260346, 6877),
(260346, 6896),
(260346, 87854),
(262500, 10227),
(262500, 14440),
(262500, 24097),
(262500, 491),
(262504, 10227),
(262504, 14440),
(262504, 1632),
(262504, 491),
(264660, 284),
(264660, 41077),
(264660, 5726),
(264660, 9349),
(270303, 26995),
(270303, 52739),
(270303, 8714),
(270946, 521),
(271110, 264),
(271110, 3036),
(271110, 420),
(271110, 84424),
(271110, 84425),
(278927, 2),
(278927, 20478),
(278927, 3036),
(278927, 7297),
(281957, 10039),
(281957, 10104),
(281957, 13796),
(281957, 28732),
(281957, 508),
(281957, 52660),
(281957, 562),
(281957, 77845),
(281957, 8870),
(286217, 1645),
(286217, 22213),
(286217, 2735),
(286217, 28788),
(286217, 306),
(286217, 6408),
(293660, 11307),
(293660, 22213),
(293660, 306),
(293660, 7505),
(293660, 78091),
(293863, 126),
(293863, 22107),
(293863, 737),
(294254, 12292),
(294254, 22213),
(294254, 3672),
(297761, 429),
(297761, 444),
(297761, 507),
(297761, 6194),
(297761, 9993);

-- --------------------------------------------------------

--
-- Table structure for table `movie_genres`
--

CREATE TABLE `movie_genres` (
  `movie_id` int DEFAULT NULL,
  `genre_id` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

--
-- Dumping data for table `movie_genres`
--

INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES
(189, 53),
(189, 80),
(76341, 12),
(76341, 28),
(76341, 53),
(76341, 878),
(76757, 12),
(76757, 14),
(76757, 28),
(76757, 878),
(82702, 12),
(82702, 14),
(82702, 16),
(82702, 28),
(82702, 35),
(82702, 10751),
(87101, 12),
(87101, 28),
(87101, 53),
(87101, 878),
(91314, 12),
(91314, 28),
(91314, 878),
(98566, 12),
(98566, 14),
(98566, 28),
(98566, 35),
(98566, 878),
(99861, 12),
(99861, 28),
(99861, 878),
(102382, 12),
(102382, 14),
(102382, 28),
(102651, 12),
(102651, 14),
(102651, 28),
(102651, 10749),
(102651, 10751),
(102899, 12),
(102899, 28),
(102899, 878),
(118340, 12),
(118340, 28),
(118340, 878),
(119450, 18),
(119450, 28),
(119450, 53),
(119450, 878),
(122917, 12),
(122917, 14),
(122917, 28),
(127585, 12),
(127585, 14),
(127585, 28),
(127585, 878),
(131631, 12),
(131631, 53),
(131631, 878),
(131634, 12),
(131634, 28),
(131634, 878),
(135397, 12),
(135397, 28),
(135397, 53),
(135397, 878),
(147441, 12),
(147441, 18),
(147441, 28),
(150540, 16),
(150540, 18),
(150540, 35),
(150540, 10751),
(150689, 14),
(150689, 18),
(150689, 10749),
(150689, 10751),
(157336, 12),
(157336, 18),
(157336, 878),
(157350, 12),
(157350, 28),
(157350, 878),
(158852, 12),
(158852, 878),
(158852, 9648),
(158852, 10751),
(168259, 28),
(177572, 12),
(177572, 16),
(177572, 28),
(177572, 35),
(177572, 10751),
(177677, 12),
(177677, 28),
(177677, 53),
(181533, 12),
(181533, 14),
(181533, 35),
(181533, 10751),
(190859, 28),
(190859, 10752),
(194662, 18),
(194662, 35),
(198184, 28),
(198184, 80),
(198184, 878),
(198663, 28),
(198663, 53),
(198663, 878),
(198663, 9648),
(205596, 18),
(205596, 36),
(205596, 53),
(205596, 10752),
(206647, 12),
(206647, 28),
(206647, 80),
(209112, 12),
(209112, 14),
(209112, 28),
(210577, 18),
(210577, 53),
(210577, 9648),
(211672, 12),
(211672, 16),
(211672, 35),
(211672, 10751),
(216015, 18),
(216015, 53),
(216015, 10749),
(225574, 28),
(225574, 53),
(225574, 9648),
(227159, 35),
(228150, 18),
(228150, 28),
(228150, 10752),
(238636, 27),
(238636, 53),
(240832, 28),
(240832, 878),
(242582, 18),
(242582, 53),
(242582, 80),
(244786, 18),
(246655, 878),
(254128, 18),
(254128, 28),
(254128, 53),
(257344, 28),
(257344, 35),
(257344, 878),
(260346, 28),
(260346, 53),
(262500, 12),
(262500, 53),
(262500, 878),
(262504, 12),
(262504, 878),
(264660, 18),
(264660, 878),
(270303, 27),
(270303, 53),
(270946, 12),
(270946, 16),
(270946, 35),
(270946, 10751),
(271110, 12),
(271110, 28),
(271110, 878),
(278927, 12),
(278927, 14),
(278927, 18),
(278927, 10751),
(281957, 12),
(281957, 18),
(281957, 37),
(281957, 53),
(286217, 12),
(286217, 18),
(286217, 878),
(293660, 12),
(293660, 28),
(293660, 35),
(293863, 14),
(293863, 18),
(293863, 10749),
(294254, 28),
(297761, 12),
(297761, 14),
(297761, 28),
(297761, 80),
(297761, 878);

-- --------------------------------------------------------

--
-- Table structure for table `movie_keywords`
--

CREATE TABLE `movie_keywords` (
  `movie_id` int DEFAULT NULL,
  `keyword_id` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

--
-- Dumping data for table `movie_keywords`
--

INSERT INTO `movie_keywords` (`movie_id`, `keyword_id`) VALUES
(189, 703),
(189, 4565),
(189, 7089),
(189, 9826),
(189, 9937),
(189, 15016),
(189, 18712),
(189, 178857),
(189, 207268),
(189, 209714),
(76341, 2964),
(76341, 3713),
(76341, 4458),
(76341, 4565),
(76341, 5657),
(76341, 10084),
(76341, 10349),
(76341, 10562),
(76341, 155499),
(76341, 190954),
(76341, 212516),
(76757, 306),
(76757, 9882),
(76757, 187056),
(76757, 209714),
(76757, 212760),
(82702, 494),
(82702, 1157),
(82702, 2858),
(82702, 5895),
(82702, 9663),
(82702, 10084),
(82702, 12554),
(82702, 157499),
(82702, 175421),
(82702, 192913),
(82702, 209714),
(87101, 83),
(87101, 310),
(87101, 679),
(87101, 1373),
(87101, 2964),
(87101, 4379),
(87101, 4565),
(87101, 9663),
(87101, 161151),
(87101, 179431),
(87101, 209714),
(91314, 9663),
(91314, 9951),
(91314, 10607),
(91314, 10891),
(91314, 14544),
(91314, 156395),
(91314, 166594),
(98566, 779),
(98566, 949),
(98566, 1701),
(98566, 2766),
(98566, 4580),
(98566, 6362),
(98566, 7002),
(98566, 9715),
(98566, 9717),
(98566, 10278),
(98566, 14512),
(98566, 41412),
(98566, 161184),
(98566, 198781),
(98566, 209714),
(99861, 8828),
(99861, 9663),
(99861, 9715),
(99861, 9717),
(99861, 10629),
(99861, 155030),
(99861, 179431),
(99861, 180547),
(99861, 209714),
(102382, 1523),
(102382, 8828),
(102382, 9663),
(102382, 9717),
(102382, 13040),
(102382, 33977),
(102382, 41594),
(102382, 163455),
(102651, 3205),
(102651, 3289),
(102651, 7430),
(102651, 177895),
(102651, 179411),
(102651, 186846),
(102651, 186847),
(102651, 186849),
(102651, 209714),
(102899, 8828),
(102899, 9715),
(102899, 9717),
(102899, 179430),
(102899, 179431),
(102899, 180547),
(102899, 209714),
(118340, 8828),
(118340, 9831),
(118340, 9882),
(118340, 12405),
(118340, 13014),
(118340, 175428),
(118340, 179430),
(118340, 179431),
(118340, 180547),
(119450, 3077),
(119450, 4090),
(119450, 4458),
(119450, 4565),
(119450, 5774),
(119450, 9663),
(119450, 9720),
(119450, 14759),
(119450, 14760),
(119450, 15149),
(119450, 158025),
(119450, 158130),
(119450, 188959),
(119450, 209714),
(122917, 417),
(122917, 603),
(122917, 604),
(122917, 606),
(122917, 609),
(122917, 611),
(122917, 12554),
(122917, 14643),
(122917, 167982),
(122917, 188270),
(122917, 234213),
(127585, 1228),
(127585, 1852),
(127585, 4379),
(127585, 8828),
(127585, 9717),
(127585, 10761),
(127585, 14527),
(127585, 161271),
(127585, 179430),
(127585, 206736),
(131631, 836),
(131631, 4458),
(131631, 4565),
(131631, 6091),
(131631, 9663),
(131631, 11322),
(131631, 18101),
(131631, 18249),
(131631, 162484),
(131631, 162845),
(131631, 165299),
(131631, 207569),
(131631, 223438),
(131634, 2020),
(131634, 2660),
(131634, 4565),
(131634, 157376),
(131634, 209714),
(131634, 223438),
(135397, 1299),
(135397, 1718),
(135397, 1720),
(135397, 1766),
(135397, 2041),
(135397, 9663),
(135397, 9937),
(135397, 10617),
(135397, 10685),
(135397, 12616),
(135397, 155582),
(135397, 158130),
(135397, 158340),
(135397, 178010),
(135397, 209714),
(135397, 223059),
(147441, 488),
(147441, 3036),
(147441, 157894),
(147441, 209714),
(147441, 211105),
(150540, 1566),
(150540, 6513),
(150540, 7942),
(150540, 10336),
(150540, 18035),
(150540, 18253),
(150540, 161155),
(150540, 163227),
(150540, 179431),
(150540, 209714),
(150540, 211269),
(150689, 995),
(150689, 2343),
(150689, 3071),
(150689, 3205),
(150689, 4152),
(150689, 9920),
(150689, 13014),
(150689, 158438),
(150689, 173003),
(150689, 186847),
(157336, 83),
(157336, 310),
(157336, 494),
(157336, 641),
(157336, 1432),
(157336, 1963),
(157336, 3417),
(157336, 3801),
(157336, 4337),
(157336, 4380),
(157336, 4565),
(157336, 4776),
(157336, 8056),
(157336, 9831),
(157336, 9882),
(157336, 10084),
(157336, 10235),
(157336, 13127),
(157336, 14544),
(157336, 14626),
(157336, 14760),
(157336, 15300),
(157336, 33479),
(157336, 154846),
(157336, 156039),
(157336, 156395),
(157336, 160331),
(157336, 162630),
(157336, 189098),
(157336, 208757),
(157336, 214349),
(157350, 818),
(157350, 4565),
(157350, 14751),
(157350, 162988),
(157350, 180492),
(157350, 211389),
(157350, 223438),
(158852, 1436),
(158852, 12332),
(158852, 40850),
(158852, 156395),
(158852, 173276),
(158852, 214714),
(158852, 214715),
(168259, 830),
(168259, 3428),
(168259, 9748),
(168259, 9937),
(168259, 33885),
(168259, 40870),
(168259, 205399),
(177572, 380),
(177572, 1701),
(177572, 2276),
(177572, 9748),
(177572, 12392),
(177572, 12446),
(177572, 14544),
(177572, 33353),
(177572, 41509),
(177572, 179430),
(177572, 198423),
(177572, 209714),
(177572, 213104),
(177572, 215235),
(177677, 212),
(177677, 470),
(177677, 1201),
(177677, 3289),
(177677, 9663),
(177677, 10364),
(177677, 10410),
(177677, 160852),
(177677, 233055),
(181533, 1406),
(181533, 2598),
(181533, 5647),
(181533, 9682),
(181533, 209642),
(190859, 1589),
(190859, 5565),
(190859, 5939),
(190859, 11219),
(190859, 33564),
(194662, 8764),
(194662, 9715),
(194662, 11440),
(194662, 14512),
(194662, 14531),
(194662, 156028),
(194662, 207716),
(198184, 310),
(198184, 803),
(198184, 14544),
(198184, 40847),
(198184, 187019),
(198663, 818),
(198663, 2158),
(198663, 4458),
(198663, 4565),
(198663, 10685),
(198663, 11469),
(198663, 15261),
(198663, 18029),
(198663, 162988),
(198663, 204967),
(198663, 223438),
(205596, 237),
(205596, 392),
(205596, 1956),
(205596, 2303),
(205596, 5565),
(205596, 208394),
(205596, 208395),
(206647, 470),
(206647, 818),
(206647, 4289),
(206647, 9663),
(206647, 14555),
(206647, 156095),
(206647, 158431),
(209112, 849),
(209112, 7002),
(209112, 9715),
(209112, 9717),
(209112, 9748),
(209112, 163455),
(209112, 195242),
(209112, 195243),
(209112, 229266),
(210577, 818),
(210577, 5809),
(210577, 10941),
(210577, 11513),
(210577, 156091),
(210577, 169962),
(210577, 191199),
(210577, 199073),
(210577, 207431),
(210577, 222665),
(211672, 3487),
(211672, 179430),
(211672, 179431),
(211672, 189481),
(211672, 190999),
(211672, 209714),
(216015, 818),
(216015, 9785),
(216015, 9888),
(216015, 12547),
(216015, 158713),
(216015, 187056),
(225574, 3800),
(225574, 10410),
(225574, 12617),
(225574, 15156),
(225574, 155238),
(225574, 162914),
(225574, 184297),
(227159, 378),
(227159, 1930),
(227159, 9663),
(227159, 15483),
(227159, 166770),
(227159, 183728),
(228150, 1956),
(228150, 2652),
(228150, 6091),
(228150, 11064),
(228150, 11102),
(228150, 11117),
(238636, 992),
(238636, 1376),
(238636, 1589),
(238636, 3544),
(238636, 4565),
(238636, 6259),
(238636, 9663),
(238636, 9748),
(238636, 9826),
(238636, 10349),
(238636, 14735),
(238636, 14819),
(238636, 15068),
(238636, 15069),
(238636, 33632),
(238636, 34079),
(238636, 50009),
(238636, 187028),
(240832, 310),
(240832, 1475),
(240832, 2051),
(240832, 2235),
(240832, 5086),
(240832, 9685),
(240832, 14964),
(240832, 33637),
(240832, 34009),
(240832, 156395),
(240832, 157959),
(240832, 234944),
(240832, 234945),
(240832, 234946),
(242582, 917),
(242582, 1353),
(242582, 3586),
(242582, 9740),
(242582, 14903),
(242582, 15483),
(242582, 158584),
(242582, 167925),
(242582, 211062),
(242582, 215774),
(244786, 1416),
(244786, 1523),
(244786, 1640),
(244786, 2176),
(244786, 14512),
(244786, 14819),
(244786, 33896),
(244786, 156823),
(244786, 170418),
(244786, 176095),
(244786, 206298),
(244786, 207739),
(246655, 1852),
(246655, 4769),
(246655, 8828),
(246655, 9715),
(246655, 9717),
(246655, 10761),
(246655, 12332),
(246655, 155030),
(246655, 176217),
(246655, 179430),
(246655, 208289),
(254128, 387),
(254128, 3521),
(254128, 188351),
(254128, 189411),
(254128, 209714),
(254128, 213895),
(254128, 213896),
(254128, 222529),
(257344, 282),
(257344, 5801),
(257344, 192962),
(257344, 209714),
(257344, 220855),
(260346, 9748),
(260346, 9826),
(260346, 10562),
(260346, 10718),
(260346, 15124),
(260346, 15300),
(260346, 180172),
(262500, 818),
(262500, 2020),
(262500, 4565),
(262500, 9663),
(262500, 162988),
(262500, 206298),
(262500, 209714),
(262500, 211389),
(262504, 818),
(262504, 2020),
(262504, 4565),
(262504, 9663),
(262504, 162988),
(262504, 206298),
(262504, 223438),
(264660, 246),
(264660, 310),
(264660, 1448),
(264660, 1533),
(264660, 1576),
(264660, 2887),
(264660, 6054),
(264660, 9758),
(264660, 10124),
(264660, 14544),
(264660, 14755),
(264660, 159433),
(264660, 161219),
(264660, 181324),
(264660, 186523),
(264660, 212737),
(264660, 214820),
(264660, 227497),
(264660, 233005),
(270303, 3713),
(270303, 6152),
(270303, 9713),
(270303, 10629),
(270303, 10873),
(270303, 206298),
(270303, 209141),
(270946, 3028),
(270946, 3645),
(270946, 209714),
(271110, 393),
(271110, 6091),
(271110, 8828),
(271110, 9663),
(271110, 9715),
(271110, 9717),
(271110, 156395),
(271110, 179430),
(271110, 179431),
(271110, 180547),
(271110, 209714),
(278927, 818),
(278927, 1585),
(278927, 1994),
(278927, 2857),
(278927, 4809),
(278927, 5650),
(278927, 8775),
(278927, 9714),
(278927, 10468),
(278927, 10787),
(278927, 11477),
(278927, 13014),
(278927, 18165),
(278927, 167625),
(281957, 494),
(281957, 570),
(281957, 818),
(281957, 1262),
(281957, 1442),
(281957, 2522),
(281957, 3593),
(281957, 9454),
(281957, 9748),
(281957, 9826),
(281957, 10322),
(281957, 10349),
(281957, 10468),
(281957, 10794),
(281957, 14819),
(281957, 157164),
(281957, 158175),
(281957, 159138),
(281957, 185722),
(281957, 194976),
(286217, 818),
(286217, 839),
(286217, 1432),
(286217, 1533),
(286217, 4003),
(286217, 9743),
(286217, 9831),
(286217, 9882),
(286217, 10160),
(286217, 10349),
(286217, 14626),
(286217, 156810),
(286217, 168603),
(286217, 179431),
(286217, 196367),
(293660, 2095),
(293660, 3070),
(293660, 8828),
(293660, 9715),
(293660, 9717),
(293660, 11687),
(293660, 179430),
(293660, 179431),
(293660, 223060),
(293863, 582),
(293863, 4978),
(293863, 9673),
(293863, 15070),
(294254, 818),
(294254, 836),
(294254, 2158),
(294254, 4458),
(294254, 4565),
(294254, 4884),
(294254, 10562),
(294254, 10685),
(294254, 12377),
(294254, 14527),
(294254, 14673),
(294254, 18034),
(294254, 41412),
(294254, 162344),
(294254, 188950),
(294254, 188957),
(294254, 204967),
(294254, 213987),
(294254, 219843),
(297761, 849),
(297761, 1296),
(297761, 2095),
(297761, 3269),
(297761, 3289),
(297761, 9715),
(297761, 194404),
(297761, 229266);

-- --------------------------------------------------------

--
-- Table structure for table `movie_languages`
--

CREATE TABLE `movie_languages` (
  `movie_id` int DEFAULT NULL,
  `language_id` int DEFAULT NULL,
  `language_role_id` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

--
-- Dumping data for table `movie_languages`
--

INSERT INTO `movie_languages` (`movie_id`, `language_id`, `language_role_id`) VALUES
(189, 24574, 2),
(76341, 24574, 2),
(76757, 24574, 2),
(82702, 24574, 2),
(87101, 24574, 2),
(91314, 24574, 2),
(98566, 24574, 2),
(99861, 24574, 2),
(102382, 24574, 2),
(102651, 24574, 2),
(102899, 24574, 2),
(118340, 24574, 2),
(119450, 24574, 2),
(122917, 24574, 2),
(127585, 24574, 2),
(131631, 24574, 2),
(131634, 24574, 2),
(135397, 24574, 2),
(147441, 24574, 2),
(150540, 24574, 2),
(150689, 24574, 2),
(157336, 24574, 2),
(157350, 24574, 2),
(158852, 24574, 2),
(168259, 24574, 2),
(177572, 24574, 2),
(177677, 24574, 2),
(181533, 24574, 2),
(190859, 24574, 2),
(194662, 24574, 2),
(198184, 24574, 2),
(198663, 24574, 2),
(205596, 24574, 2),
(206647, 24574, 2),
(209112, 24574, 2),
(210577, 24574, 2),
(211672, 24574, 2),
(216015, 24574, 2),
(225574, 24574, 2),
(227159, 24574, 2),
(228150, 24574, 2),
(238636, 24574, 2),
(240832, 24574, 2),
(242582, 24574, 2),
(244786, 24574, 2),
(246655, 24574, 2),
(254128, 24574, 2),
(257344, 24574, 2),
(260346, 24574, 2),
(262500, 24574, 2),
(262504, 24574, 2),
(264660, 24574, 2),
(270303, 24574, 2),
(270946, 24574, 2),
(271110, 24574, 2),
(278927, 24574, 2),
(281957, 24574, 2),
(286217, 24574, 2),
(293660, 24574, 2),
(293863, 24574, 2),
(294254, 24574, 2),
(297761, 24574, 2),
(177677, 24575, 2),
(177677, 24576, 2),
(206647, 24576, 2),
(225574, 24576, 2),
(271110, 24576, 2),
(206647, 24579, 2),
(240832, 24579, 2),
(281957, 24579, 2),
(206647, 24580, 2),
(240832, 24580, 2),
(240832, 24587, 2),
(286217, 24587, 2),
(271110, 24588, 2),
(206647, 24595, 2),
(271110, 24614, 2),
(240832, 24615, 2),
(206647, 24574, 1),
(99861, 24574, 1),
(209112, 24574, 1),
(122917, 24574, 1),
(271110, 24574, 1),
(135397, 24574, 1),
(91314, 24574, 1),
(102382, 24574, 1),
(168259, 24574, 1),
(127585, 24574, 1),
(76757, 24574, 1),
(246655, 24574, 1),
(297761, 24574, 1),
(150540, 24574, 1),
(278927, 24574, 1),
(102651, 24574, 1),
(119450, 24574, 1),
(158852, 24574, 1),
(177572, 24574, 1),
(118340, 24574, 1),
(157336, 24574, 1),
(131634, 24574, 1),
(87101, 24574, 1),
(76341, 24574, 1),
(177677, 24574, 1),
(147441, 24574, 1),
(82702, 24574, 1),
(281957, 24574, 1),
(270946, 24574, 1),
(102899, 24574, 1),
(181533, 24574, 1),
(131631, 24574, 1),
(98566, 24574, 1),
(254128, 24574, 1),
(262500, 24574, 1),
(262504, 24574, 1),
(286217, 24574, 1),
(150689, 24574, 1),
(257344, 24574, 1),
(157350, 24574, 1),
(228150, 24574, 1),
(211672, 24574, 1),
(189, 24574, 1),
(210577, 24574, 1),
(294254, 24574, 1),
(293660, 24574, 1),
(190859, 24574, 1),
(225574, 24574, 1),
(198184, 24574, 1),
(260346, 24574, 1),
(240832, 24574, 1),
(216015, 24574, 1),
(227159, 24574, 1),
(198663, 24574, 1),
(293863, 24574, 1),
(194662, 24574, 1),
(205596, 24574, 1),
(264660, 24574, 1),
(238636, 24574, 1),
(242582, 24574, 1),
(244786, 24574, 1),
(270303, 24574, 1);

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` int NOT NULL,
  `order_code` varchar(20) NOT NULL,
  `penitip_id` int NOT NULL,
  `jastiper_id` int NOT NULL,
  `total_harga` decimal(12,2) NOT NULL,
  `status` enum('Dipesan','Dibeli','Dikirim','Tiba','Selesai') NOT NULL DEFAULT 'Dipesan',
  `is_saldo_released` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`id`, `order_code`, `penitip_id`, `jastiper_id`, `total_harga`, `status`, `is_saldo_released`, `created_at`) VALUES
(1, 'JTG-0142', 2, 1, 290000.00, 'Tiba', 0, '2026-11-26 09:52:01');

-- --------------------------------------------------------

--
-- Table structure for table `order_details`
--

CREATE TABLE `order_details` (
  `id` int NOT NULL,
  `order_id` int NOT NULL,
  `item_id` int NOT NULL,
  `nama_barang` varchar(150) NOT NULL,
  `harga` decimal(12,2) NOT NULL,
  `qty` int NOT NULL,
  `subtotal` decimal(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `order_details`
--

INSERT INTO `order_details` (`id`, `order_id`, `item_id`, `nama_barang`, `harga`, `qty`, `subtotal`) VALUES
(1, 1, 1, 'Tokyo Banana', 85000.00, 2, 170000.00),
(2, 1, 2, 'Hada Labo Lotion', 120000.00, 1, 120000.00);

-- --------------------------------------------------------

--
-- Table structure for table `person`
--

CREATE TABLE `person` (
  `person_id` int NOT NULL,
  `person_name` varchar(500) DEFAULT NULL,
  `url_photo` varchar(500) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

--
-- Dumping data for table `person`
--

INSERT INTO `person` (`person_id`, `person_name`, `url_photo`) VALUES
(3, 'Harrison Ford', 'https://commons.wikimedia.org/wiki/Special:FilePath/Harrison_Ford_-_Televerse_2025-03.jpg'),
(19, 'Allison Janney', 'https://commons.wikimedia.org/wiki/Special:FilePath/Allison_Janney_(40568877620).jpg'),
(48, 'Sean Bean', 'https://commons.wikimedia.org/wiki/Special:FilePath/Sean_Bean_Anemone-25_(cropped).jpg'),
(64, 'Gary Oldman', 'https://commons.wikimedia.org/wiki/Special:FilePath/Gary_Oldman_(13925515511)_(cropped).jpg'),
(103, 'Mark Ruffalo', 'https://commons.wikimedia.org/wiki/Special:FilePath/Mark_Ruffalo_(36201774756)_(cropped).jpg'),
(112, 'Cate Blanchett', 'https://commons.wikimedia.org/wiki/Special:FilePath/Cate_Blanchett-63298_(cropped_2).jpg'),
(116, 'Keira Knightley', 'https://commons.wikimedia.org/wiki/Special:FilePath/Knightley_Bafta_2015_07.png'),
(131, 'Jake Gyllenhaal', 'https://commons.wikimedia.org/wiki/Special:FilePath/Jake_Gyllenhaal_2019_by_Glenn_Francis.jpg'),
(134, 'Jamie Foxx', 'https://commons.wikimedia.org/wiki/Special:FilePath/TIFF_2019_jamie_foxx_(cropped).jpg'),
(192, 'Morgan Freeman', 'https://commons.wikimedia.org/wiki/Special:FilePath/Morgan_Freeman_at_The_Pentagon_on_2_August_2023_-_230802-D-PM193-3363_(cropped).jpg'),
(204, 'Kate Winslet', 'https://commons.wikimedia.org/wiki/Special:FilePath/KateWinslet_(cropped).jpg'),
(287, 'Brad Pitt', 'https://commons.wikimedia.org/wiki/Special:FilePath/Brad_Pitt-69858.jpg'),
(449, 'Jay Baruchel', 'https://commons.wikimedia.org/wiki/Special:FilePath/Jay_Baruchel_06.jpg'),
(454, 'Michael Peu00f1a', 'https://commons.wikimedia.org/wiki/Special:FilePath/Michael_Pe%C3%B1a-4389.jpg'),
(500, 'Tom Cruise', 'https://commons.wikimedia.org/wiki/Special:FilePath/Tom_Cruise_at_53rd_Saturn_Awards_2026-01.jpg'),
(819, 'Edward Norton', 'https://commons.wikimedia.org/wiki/Special:FilePath/Ed_Norton_and_Shauna_Robertson_TIFF_2025_(cropped).jpg'),
(880, 'Ben Affleck', 'https://commons.wikimedia.org/wiki/Special:FilePath/Ben_Affleck_at_83rd_Venice_International_Film_Festival-1_(cropped).jpg'),
(886, 'William Fichtner', 'https://commons.wikimedia.org/wiki/Special:FilePath/William_Fichtner_(28000180188)_(cropped).jpg'),
(887, 'Owen Wilson', 'https://commons.wikimedia.org/wiki/Special:FilePath/Owen_Wilson_Cannes_2011.jpg'),
(1100, 'Arnold Schwarzenegger', 'https://commons.wikimedia.org/wiki/Special:FilePath/Arnold_Schwarzenegger_-_Austrian_World_Summit_2026_BHO-2906.jpg'),
(1231, 'Julianne Moore', 'https://commons.wikimedia.org/wiki/Special:FilePath/Julianne_Moore_at_the_2026_Cannes_Film_Festival-65472_(cropped).jpg'),
(1241, 'John Turturro', 'https://commons.wikimedia.org/wiki/Special:FilePath/John_Turturro_at_the_2026_New_York_Film_Festival-006.jpg'),
(1245, 'Scarlett Johansson', 'https://commons.wikimedia.org/wiki/Special:FilePath/Scarlett_Johansson-8588.jpg'),
(1247, 'Matthew Goode', 'https://commons.wikimedia.org/wiki/Special:FilePath/Matthew_Goode_2014.jpg'),
(1283, 'Helena Bonham Carter', 'https://commons.wikimedia.org/wiki/Special:FilePath/MerchantIvoryCurzMayfair201124_(16_of_28)_(54154554145)_(cropped).jpg'),
(1327, 'Ian McKellen', 'https://commons.wikimedia.org/wiki/Special:FilePath/SDCC13_-_Ian_McKellen.jpg'),
(1333, 'Andy Serkis', 'https://commons.wikimedia.org/wiki/Special:FilePath/Andy_Serkis_at_MEGACON_Orlando_2025.png'),
(1461, 'George Clooney', 'https://commons.wikimedia.org/wiki/Special:FilePath/George_Clooney_Jay_Kelly-19_(cropped).jpg'),
(1532, 'Bill Murray', 'https://commons.wikimedia.org/wiki/Special:FilePath/Bill_Murray_at_the_2025_Sundance_Film_Festival_2_(cropped).jpg'),
(1640, 'Stellan Skarsgu00e5rd', 'https://commons.wikimedia.org/wiki/Special:FilePath/Stellan_Skarsg%C3%A5rd-9707_(cropped).jpg'),
(1813, 'Anne Hathaway', 'https://commons.wikimedia.org/wiki/Special:FilePath/AnneHathaway-byPhilipRomano-Crop.jpg'),
(1892, 'Matt Damon', 'https://commons.wikimedia.org/wiki/Special:FilePath/MattDamon-byPhilipRomano2.jpg'),
(1893, 'Casey Affleck', 'https://commons.wikimedia.org/wiki/Special:FilePath/Casey_Affleck_at_the_83rd_Venice_International_Film_Festival.jpg'),
(1907, 'Kathy Baker', 'https://commons.wikimedia.org/wiki/Special:FilePath/KathyBaker_(cropped).jpg'),
(1979, 'Kevin Spacey', 'https://commons.wikimedia.org/wiki/Special:FilePath/Kevin_Spacey-9243.jpg'),
(2053, 'Bill Paxton', 'https://commons.wikimedia.org/wiki/Special:FilePath/Bill_Paxton_by_Gage_Skidmore.jpg'),
(2157, 'Robin Williams', 'https://commons.wikimedia.org/wiki/Special:FilePath/Robin_Williams_1996_(cropped)_2.jpg'),
(2178, 'Forest Whitaker', 'https://commons.wikimedia.org/wiki/Special:FilePath/Forest_Whitaker_TIFF_2026_02_(cropped).jpg'),
(2232, 'Michael Keaton', 'https://commons.wikimedia.org/wiki/Special:FilePath/Michael_Keaton-63916_(cropped).jpg'),
(2282, 'Ben Kingsley', 'https://commons.wikimedia.org/wiki/Special:FilePath/Ben_Kingsley_by_Gage_Skidmore.jpg'),
(2283, 'Stanley Tucci', 'https://commons.wikimedia.org/wiki/Special:FilePath/ConclaveBFILFF101024_(9_of_44)_(54062519935)_(cropped).jpg'),
(2295, 'Mickey Rourke', 'https://commons.wikimedia.org/wiki/Special:FilePath/Mickey_Rourke_10_December_2010_(cropped).jpeg'),
(2524, 'Tom Hardy', 'https://commons.wikimedia.org/wiki/Special:FilePath/Tom_Hardy_Locke_Premiere.jpg'),
(2888, 'Will Smith', 'https://commons.wikimedia.org/wiki/Special:FilePath/TechCrunch_Disrupt_San_Francisco_2019_-_Day_1_(48834070763)_(cropped).jpg'),
(2960, 'Amr Waked', 'https://commons.wikimedia.org/wiki/Special:FilePath/Amr_Waked_at_2025_Cannes_Eagles_of_the_Republic_Photocall_1.jpg'),
(3223, 'Robert Downey Jr.', 'https://commons.wikimedia.org/wiki/Special:FilePath/RobertDowneyJr-byPhilipRomano7_(cropped).jpg'),
(3292, 'Nicholas Hoult', 'https://commons.wikimedia.org/wiki/Special:FilePath/Nicholas_Hoult-67849_(cropped).jpg'),
(3392, 'Michael Douglas', 'https://commons.wikimedia.org/wiki/Special:FilePath/59th_Karlovy_Vary_International_Film_Festival%2C_Michael_Douglas_09(cropped).jpg'),
(3489, 'Naomi Watts', 'https://commons.wikimedia.org/wiki/Special:FilePath/Naomi_Watts_at_the_2024_New_York_Film_Festival_2_(cropped).jpg'),
(3894, 'Christian Bale', 'https://commons.wikimedia.org/wiki/Special:FilePath/Christian_Bale-7837.jpg'),
(3895, 'Michael Caine', 'https://commons.wikimedia.org/wiki/Special:FilePath/Michael_Caine_-_Viennale_2012_g_(cropped).jpg'),
(3896, 'Liam Neeson', 'https://commons.wikimedia.org/wiki/Special:FilePath/Liam_Neeson_Deauville_2012_2.jpg'),
(4491, 'Jennifer Aniston', 'https://commons.wikimedia.org/wiki/Special:FilePath/JenniferAnistonHWoFFeb2012.jpg'),
(4581, 'Steve Coogan', 'https://commons.wikimedia.org/wiki/Special:FilePath/Steve_Coogan_at_BAFTAs_2026_02.jpg'),
(4587, 'Halle Berry', 'https://commons.wikimedia.org/wiki/Special:FilePath/Halle_Berry-1910.jpg'),
(4808, 'Giancarlo Esposito', 'https://commons.wikimedia.org/wiki/Special:FilePath/Giancarlo_Esposito_at_Comic_Con_Oakland_2026_-_2_(cropped).jpg'),
(5469, 'Ralph Fiennes', 'https://commons.wikimedia.org/wiki/Special:FilePath/ConclaveBFILFF101024_(16_of_44)_(54062064271)_(cropped).jpg'),
(5530, 'James McAvoy', 'https://commons.wikimedia.org/wiki/Special:FilePath/James_Mcavoy_MCM_Birmingham_%E2%80%9927.jpg'),
(5916, 'Rosario Dawson', 'https://commons.wikimedia.org/wiki/Special:FilePath/Rosario_Dawson_2025.jpg'),
(6193, 'Leonardo DiCaprio', 'https://commons.wikimedia.org/wiki/Special:FilePath/LeoPTABFI191125-28_(cropped).jpg'),
(6885, 'Charlize Theron', 'https://commons.wikimedia.org/wiki/Special:FilePath/CharlizeTheron-byPhilipRomano2.jpg'),
(6949, 'John Malkovich', 'https://commons.wikimedia.org/wiki/Special:FilePath/John_Malkovich%2C_Berlinale_2023_(cropped).jpg'),
(6968, 'Hugh Jackman', 'https://commons.wikimedia.org/wiki/Special:FilePath/Hugh_Jackman_Is_This_Thing_On-68_(cropped).jpg'),
(7031, 'Julian Rhind-Tutt', 'https://ntvb.tmsimg.com/assets/assets/214297_v9_bb.jpg'),
(7060, 'Martin Freeman', 'https://commons.wikimedia.org/wiki/Special:FilePath/Martin_Freeman-5341.jpg'),
(7090, 'Kelsey Grammer', 'https://commons.wikimedia.org/wiki/Special:FilePath/Kelsey_Grammer_Young_Washington_Film_Screening_2026_(cropped).jpg'),
(7132, 'Vincent D\'Onofrio', 'https://commons.wikimedia.org/wiki/Special:FilePath/Vincent_D%27Onofrio_GalaxyCon_Nashville_052026-4.jpg'),
(7399, 'Ben Stiller', 'https://commons.wikimedia.org/wiki/Special:FilePath/Ben_Stiller_2026.jpg'),
(7499, 'Jared Leto', 'https://commons.wikimedia.org/wiki/Special:FilePath/Jared_Leto_by_Gage_Skidmore_2.jpg'),
(8167, 'Paul Walker', 'https://commons.wikimedia.org/wiki/Special:FilePath/PaulWalkerEdit-1.jpg'),
(8169, 'Tyrese Gibson', 'https://commons.wikimedia.org/wiki/Special:FilePath/Tyrese_Gibson_(2M1sAU997YY).png'),
(8447, 'Jeff Daniels', 'https://commons.wikimedia.org/wiki/Special:FilePath/Jeff_Daniels_May_2018_(cropped).jpg'),
(8691, 'Zoe Saldana', 'https://commons.wikimedia.org/wiki/Special:FilePath/Zoe_Saldana_(Headshot).jpg'),
(8784, 'Daniel Craig', 'https://commons.wikimedia.org/wiki/Special:FilePath/Daniel_Craig_TIFF_2025_Red_Carpet_(cropped).jpg'),
(9273, 'Amy Adams', 'https://commons.wikimedia.org/wiki/Special:FilePath/Amy_Adams_at_the_2024_Toronto_International_Film_Festival._03_(cropped).jpg'),
(9281, 'Elizabeth Banks', 'https://commons.wikimedia.org/wiki/Special:FilePath/Elizabeth_Banks_during_interview_in_2019.png'),
(9560, 'Ellen Burstyn', 'https://commons.wikimedia.org/wiki/Special:FilePath/Ellen_Burstyn_at_the_2009_Tribeca_Film_Festival.jpg'),
(10182, 'Ving Rhames', 'https://commons.wikimedia.org/wiki/Special:FilePath/Ving_Rhames_2010_(4710601891)_(cropped).jpg'),
(10297, 'Matthew McConaughey', 'https://commons.wikimedia.org/wiki/Special:FilePath/Matthew_McConaughey_at_the_2025_Toronto_Film_Festival_(3x4_cropped).jpg'),
(10696, 'Famke Janssen', 'https://commons.wikimedia.org/wiki/Special:FilePath/Famke_Janssen_by_Gage_Skidmore_2.jpg'),
(10859, 'Ryan Reynolds', 'https://commons.wikimedia.org/wiki/Special:FilePath/Deadpool_2_Japan_Premiere_Red_Carpet_Ryan_Reynolds_(cropped).jpg'),
(10882, 'Rosamund Pike', 'https://commons.wikimedia.org/wiki/Special:FilePath/2026_Rosamund_Pike_(cropped).jpg'),
(10959, 'Shia LaBeouf', 'https://commons.wikimedia.org/wiki/Special:FilePath/Shia_LaBeouf_2022.jpg'),
(11108, 'Simon Pegg', 'https://commons.wikimedia.org/wiki/Special:FilePath/Simon_Pegg_Taxi_Driver_Tribeca_Festival_2026-16_(cropped).jpg'),
(11701, 'Angelina Jolie', 'https://commons.wikimedia.org/wiki/Special:FilePath/Angelina_Jolie-643531_(cropped).jpg'),
(11705, 'Michelle Monaghan', 'https://commons.wikimedia.org/wiki/Special:FilePath/Michelle_Monaghan_(42734734175)_(cropped).jpg'),
(11825, 'Maggie Grace', 'https://commons.wikimedia.org/wiki/Special:FilePath/Maggie_Grace_by_Gage_Skidmore_2.jpg'),
(12080, 'Conrad Vernon', 'https://img.festival-cannes.com/eyJidWNrZXQiOiJtZWRpYSIsImtleSI6InVwbG9hZHNcLzIwMjNcLzAzXC83NjM0OS5qcGciLCJlZGl0cyI6eyJyZXNpemUiOnsid2lkdGgiOjU1NiwiaGVpZ2h0Ijo2ODAsImZpdCI6ImNvdmVyIn19fQ%3D%3D'),
(12097, 'Christopher Knights', 'https://images.entertainment.ie/person/fsdaXx2ytNx2KEW438mlFfSSzkc.jpg?q=high&w=400'),
(12098, 'Chris Miller', 'https://commons.wikimedia.org/wiki/Special:FilePath/Chris_Miller_2011_Puss_in_Boots_Australia.jpg'),
(12835, 'Vin Diesel', 'https://commons.wikimedia.org/wiki/Special:FilePath/Vin_Diesel_by_Gage_Skidmore_2.jpg'),
(13240, 'Mark Wahlberg', 'https://commons.wikimedia.org/wiki/Special:FilePath/Mark_Wahlberg_2021.jpg'),
(14343, 'Rene Russo', 'https://commons.wikimedia.org/wiki/Special:FilePath/Rene_Russo_1996.jpg'),
(15336, 'Dougray Scott', 'https://commons.wikimedia.org/wiki/Special:FilePath/Dougray_Scott_at_Tiff_2023.jpg'),
(16828, 'Chris Evans', 'https://commons.wikimedia.org/wiki/Special:FilePath/Chris_Evans_at_the_2025_Toronto_International_Film_Festival_(cropped).jpg'),
(16851, 'Josh Brolin', 'https://commons.wikimedia.org/wiki/Special:FilePath/Josh_Brolin_TIFF_2025_(cropped).jpg'),
(17199, 'Corey Johnson', 'https://commons.wikimedia.org/wiki/Special:FilePath/Corey_Johnson_(26221351243)_(cropped-1).jpg'),
(17276, 'Gerard Butler', 'https://commons.wikimedia.org/wiki/Special:FilePath/Gerard_Butler_(29681162176).jpg'),
(17288, 'Michael Fassbender', 'https://commons.wikimedia.org/wiki/Special:FilePath/Michael_Fassbender_at_the_2026_Cannes_Film_Festival_02_(cropped).jpg'),
(17604, 'Jeremy Renner', 'https://commons.wikimedia.org/wiki/Special:FilePath/Jeremy_Renner_at_TIFF_2025_(cropped).jpg'),
(17605, 'Idris Elba', 'https://commons.wikimedia.org/wiki/Special:FilePath/Idris_Elba_A_House_of_Dynamite-21_(cropped).jpg'),
(17647, 'Michelle Rodriguez', 'https://commons.wikimedia.org/wiki/Special:FilePath/Michelle_Rodriguez_Cannes_2018_cropped.jpg'),
(17832, 'Carla Gugino', 'https://commons.wikimedia.org/wiki/Special:FilePath/Carla_Gugino_at_Brussels_Comic_Con_2025_(54514613642).jpg'),
(17838, 'Rami Malek', 'https://commons.wikimedia.org/wiki/Special:FilePath/Rami_Malek_at_the_2026_Cannes_Film_Festival-69448.jpg'),
(18050, 'Elle Fanning', 'https://commons.wikimedia.org/wiki/Special:FilePath/Elle_Fanning_by_Gage_Skidmore_2.jpg'),
(18277, 'Sandra Bullock', 'https://commons.wikimedia.org/wiki/Special:FilePath/Sandra_Bullock_at_The_Egyptian_Theatre_2024.jpg'),
(18864, 'Tom McGrath', 'https://commons.wikimedia.org/wiki/Special:FilePath/Tom_McGrath_by_Gage_Skidmore_2.jpg'),
(18918, 'Dwayne Johnson', 'https://commons.wikimedia.org/wiki/Special:FilePath/Dwayne_Johnson-1764_(4x5_cropped_with_moderate_headroom).jpg'),
(18973, 'Mila Kunis', 'https://commons.wikimedia.org/wiki/Special:FilePath/Mila_Kunis_TIFF_2025_(cropped).jpg'),
(18997, 'Bryce Dallas Howard', 'https://commons.wikimedia.org/wiki/Special:FilePath/Bryce_Dallas_Howard_-_Los_Angeles_Comic_Con_2025.jpg'),
(18999, 'J.K. Simmons', 'https://commons.wikimedia.org/wiki/Special:FilePath/JK_Simmons_at_the_2024_Toronto_International_Film_Festival_(cropped).jpg'),
(19034, 'Evangeline Lilly', 'https://commons.wikimedia.org/wiki/Special:FilePath/Evangeline_Lilly_(53390939662).jpg'),
(19278, 'Bill Hader', 'https://commons.wikimedia.org/wiki/Special:FilePath/Bill_Hader_(29419489470)_(cropped).jpg'),
(19292, 'Adam Sandler', 'https://commons.wikimedia.org/wiki/Special:FilePath/Jackie_Sandler_Adam_Sandler_Jay_Kelly-36_(3x4).jpg'),
(19492, 'Viola Davis', 'https://commons.wikimedia.org/wiki/Special:FilePath/Viola_Davis_at_the_Air_Premiere_at_SXSW_(cropped).jpg'),
(19498, 'Jon Bernthal', 'https://commons.wikimedia.org/wiki/Special:FilePath/JonBernthal-byPhilipRomano2.jpg'),
(19537, 'Megan Fox', 'https://commons.wikimedia.org/wiki/Special:FilePath/Megan_Fox_-_Jennifer%27s_Body.jpg'),
(20191, 'Jose Pablo Cantillo', 'https://commons.wikimedia.org/wiki/Special:FilePath/Jose_Pablo_Cantillo_2015.jpg'),
(20286, 'Toby Kebbell', 'https://commons.wikimedia.org/wiki/Special:FilePath/Toby_Kebbell_by_Gage_Skidmore.jpg'),
(21007, 'Jonah Hill', 'https://commons.wikimedia.org/wiki/Special:FilePath/Jonah_Hill-4939_(cropped)_(cropped).jpg'),
(21125, 'Richard Kind', 'https://commons.wikimedia.org/wiki/Special:FilePath/Richard_Kind_Jay_Kelly-67_(cropped).jpg'),
(21127, 'Bobby Cannavale', 'https://commons.wikimedia.org/wiki/Special:FilePath/Bobby_Cannavale_Blue_Moon-19_(cropped).jpg'),
(21200, 'Will Arnett', 'https://commons.wikimedia.org/wiki/Special:FilePath/Will_Arnett_Is_This_Thing_On-11_(cropped).jpg'),
(22226, 'Paul Rudd', 'https://commons.wikimedia.org/wiki/Special:FilePath/Paul_Rudd_at_the_2026_New_York_Film_Festival-003.jpg'),
(22970, 'Peter Dinklage', 'https://commons.wikimedia.org/wiki/Special:FilePath/Peter_Dinklage_by_Gage_Skidmore_2.jpg'),
(23459, 'Sienna Miller', 'https://commons.wikimedia.org/wiki/Special:FilePath/Sienna_Miller_Berlinale_2017.jpg'),
(23532, 'Jason Bateman', 'https://commons.wikimedia.org/wiki/Special:FilePath/Jason_Bateman.jpg'),
(24045, 'Joseph Gordon-Levitt', 'https://commons.wikimedia.org/wiki/Special:FilePath/Joseph_Gordon_Levitt_Sundance_Film_Festival_2026_(cropped).jpg'),
(25072, 'Oscar Isaac', 'https://commons.wikimedia.org/wiki/Special:FilePath/Oscar_Isaac_at_82nd_Venice_International_Film_Festival-1_(cropped).jpg'),
(25136, 'Ken Stott', 'https://commons.wikimedia.org/wiki/Special:FilePath/Ken_Stott_(cropped-J1).jpg'),
(25663, 'Thomas Brodie-Sangster', 'https://commons.wikimedia.org/wiki/Special:FilePath/Thomas_Brodie-Sangster_by_Gage_Skidmore_2.jpg'),
(26060, 'Hugh Keays-Byrne', 'https://commons.wikimedia.org/wiki/Special:FilePath/Hugh_Keays-Byrne_2019_(32175116127)_cropped.jpg'),
(27319, 'Christoph Waltz', 'https://commons.wikimedia.org/wiki/Special:FilePath/Christoph_Waltz_at_82nd_Venice_International_Film_Festival-1_(cropped).jpg'),
(27972, 'Josh Hutcherson', 'https://commons.wikimedia.org/wiki/Special:FilePath/Josh_Hutcherson_by_Gage_Skidmore_2.jpg'),
(28782, 'Monica Bellucci', 'https://commons.wikimedia.org/wiki/Special:FilePath/Monica_Bellucci_at_%22Kettic%C3%A8%22_photocall_during_the_79th_Locarno_Film_Festival_2_(cropped).jpg'),
(30315, 'Richard Armitage', 'https://commons.wikimedia.org/wiki/Special:FilePath/Richard_Armitage_2014_(cropped).jpg'),
(31168, 'Kiele Sanchez', 'https://commons.wikimedia.org/wiki/Special:FilePath/Kiele_Sanchez_-_Kingdom_Premiere_Oct_2014_(cropped).jpg'),
(32895, 'Kevin James', 'https://commons.wikimedia.org/wiki/Special:FilePath/Kevin_James_2011_(Cropped).jpg'),
(32987, 'Sam Riley', 'https://commons.wikimedia.org/wiki/Special:FilePath/MKr350531_Sam_Riley_(NRW-Empfang%2C_Berlinale_2024).jpg'),
(33192, 'Joel Edgerton', 'https://commons.wikimedia.org/wiki/Special:FilePath/Joel_Edgerton_-_Train_Dreams.jpg'),
(33235, 'Logan Lerman', 'https://commons.wikimedia.org/wiki/Special:FilePath/Logan_Lerman_at_the_2025_Sundance_Film_Festival_3_(cropped).jpg'),
(36594, 'Juno Temple', 'https://commons.wikimedia.org/wiki/Special:FilePath/Juno_Temple_at_Sundance_2011.jpg'),
(37153, 'Zou00eb Kravitz', 'https://commons.wikimedia.org/wiki/Special:FilePath/Zoe_Kravitz_2020_dvna_studio.jpg'),
(37158, 'Carmen Ejogo', 'https://commons.wikimedia.org/wiki/Special:FilePath/Carmen_Ejogo_on_The_Movie_Blog.jpg'),
(37625, 'Andrew Garfield', 'https://commons.wikimedia.org/wiki/Special:FilePath/Andrew_Garfield_After_The_Hunt-22_(cropped).jpg'),
(37632, 'Eddie Redmayne', 'https://commons.wikimedia.org/wiki/Special:FilePath/Eddie_Redmayne_Broadway_2024.jpg'),
(38673, 'Channing Tatum', 'https://commons.wikimedia.org/wiki/Special:FilePath/Channing_Tatum_at_the_2026_Berlin_International_Film_Festival-69843.jpg'),
(41091, 'Kristen Wiig', 'https://commons.wikimedia.org/wiki/Special:FilePath/Kristin_Wiig_2013.jpg'),
(41292, 'Keri Russell', 'https://commons.wikimedia.org/wiki/Special:FilePath/Keri_Russell_(13948636905)_(cropped).jpg'),
(41419, 'Hugh Laurie', 'https://commons.wikimedia.org/wiki/Special:FilePath/Hugh_Laurie%2C_from_a_bit_of_Fry_%26_Laurie%2C_http---en.wikipedia.org-wiki-Hugh_laurie_(9450843901)_(cropped).jpg'),
(41686, 'Neil Patrick Harris', 'https://commons.wikimedia.org/wiki/Special:FilePath/Neil_Patrick_Harris-3023_(cropped).jpg'),
(44735, 'Jesse Eisenberg', 'https://commons.wikimedia.org/wiki/Special:FilePath/JesseEisenberg-byPhilipRomano.jpg'),
(49735, 'Aidan Gillen', 'https://commons.wikimedia.org/wiki/Special:FilePath/Aidan_Gillen_Official.jpg'),
(49971, 'Jennifer Ehle', 'https://commons.wikimedia.org/wiki/Special:FilePath/Jennifer_Ehle_(30443863926).jpg'),
(51329, 'Bradley Cooper', 'https://commons.wikimedia.org/wiki/Special:FilePath/Bradley_Cooper_Is_This_Thing_On-41_(cropped).jpg'),
(51990, 'T.J. Miller', 'https://commons.wikimedia.org/wiki/Special:FilePath/T._J._Miller_by_Gage_Skidmore_2.jpg'),
(52018, 'Britt Robertson', 'https://commons.wikimedia.org/wiki/Special:FilePath/Britt_Robertson_(40606627200)_(cropped-bis).jpg'),
(53240, 'Riz Ahmed', 'https://commons.wikimedia.org/wiki/Special:FilePath/Riz_Ahmed-7658_(cropped).jpg'),
(53650, 'Anthony Mackie', 'https://commons.wikimedia.org/wiki/Special:FilePath/Anthony_Mackie_on_the_Green_Carpet_at_the_2025_Zurich_Film_Festival_03_(cropped).jpg'),
(54415, 'Josh Gad', 'https://commons.wikimedia.org/wiki/Special:FilePath/Josh_Gad_at_San_Diego_Comic_Con_2026-2.jpg'),
(54693, 'Emma Stone', 'https://commons.wikimedia.org/wiki/Special:FilePath/Emma_Stone_at_the_2025_Venice_Film_Festival-6313_(cropped).jpg'),
(54882, 'Morena Baccarin', 'https://commons.wikimedia.org/wiki/Special:FilePath/Morena_Baccarin_at_the_2024_Toronto_International_Film_Festival_2_(cropped).jpg'),
(55152, 'Campbell Scott', 'https://commons.wikimedia.org/wiki/Special:FilePath/Campbell_Scott_at_the_2024_Toronto_International_Film_Festival_(cropped).jpg'),
(55636, 'Donald Sutherland', 'https://commons.wikimedia.org/wiki/Special:FilePath/Donald_Sutherland_(cropped).JPG'),
(56322, 'Amy Poehler', 'https://commons.wikimedia.org/wiki/Special:FilePath/Amy_Poehler_(53671989427)_cropped.jpg'),
(56614, 'Ray Stevenson', 'https://commons.wikimedia.org/wiki/Special:FilePath/Ray_Stevenson_March_18%2C_2014_(cropped).jpg'),
(56731, 'Jessica Alba', 'https://commons.wikimedia.org/wiki/Special:FilePath/Jessica_Alba_-_Los_Angeles_Comic_Con_2025.jpg'),
(57755, 'Woody Harrelson', 'https://commons.wikimedia.org/wiki/Special:FilePath/Woody_Harrelson_191020-N-NU281-1028_(cropped).jpg'),
(58224, 'Jason Sudeikis', 'https://commons.wikimedia.org/wiki/Special:FilePath/Jason_Sudeikis_-_How_to_Start.jpg'),
(58225, 'Zach Galifianakis', 'https://commons.wikimedia.org/wiki/Special:FilePath/Zach_Galifianakis_2012_(cropped).jpg'),
(59175, 'Blake Lively', 'https://commons.wikimedia.org/wiki/Special:FilePath/Guests_at_the_2026_Met_Gala_435_(Blake_Lively).jpg'),
(59219, 'Kyle Gallner', 'https://commons.wikimedia.org/wiki/Special:FilePath/Kyle_Gallner_at_TIFF_2025_(cropped).jpg'),
(59233, 'Scoot McNairy', 'https://commons.wikimedia.org/wiki/Special:FilePath/Scoot_McNairy_at_the_2024_Toronto_International_Film_Festival._02_(cropped).jpg'),
(59251, 'Victor Rasuk', 'https://commons.wikimedia.org/wiki/Special:FilePath/Victor_Rasuk_2016-09-16_(cropped).jpg'),
(59258, 'Lewis Black', 'https://commons.wikimedia.org/wiki/Special:FilePath/Lewis_Black_Aviano_2.jpg'),
(60898, 'Sebastian Stan', 'https://commons.wikimedia.org/wiki/Special:FilePath/Sebastian_Stan-64526.jpg'),
(61186, 'Nicola Peltz', 'https://commons.wikimedia.org/wiki/Special:FilePath/Nicola-Peltz-3.jpg'),
(64295, 'Alan Ritchson', 'https://commons.wikimedia.org/wiki/Special:FilePath/Alan_Ritchson_at_TIFF_2025_(cropped).jpg'),
(64880, 'Choi Min-sik', 'https://commons.wikimedia.org/wiki/Special:FilePath/Choi_Min-sik.jpg'),
(65524, 'Ioan Gruffudd', 'https://commons.wikimedia.org/wiki/Special:FilePath/Ioan_Gruffudd_at_the_2011_Comic-Con_International.jpg'),
(65717, 'Jon Hamm', 'https://commons.wikimedia.org/wiki/Special:FilePath/Jon_Hamm_at_the_2026_Toronto_International_Film_Festival.jpg'),
(66580, 'Scott Adsit', 'https://commons.wikimedia.org/wiki/Special:FilePath/Scott_Adsit_in_2025.jpg'),
(70303, 'Zach Gilford', 'https://commons.wikimedia.org/wiki/Special:FilePath/Zach_Gilford_on_RealTVfilms.jpg'),
(70904, 'Michelle Dockery', 'https://commons.wikimedia.org/wiki/Special:FilePath/Michelle_Dockery_2019.jpg'),
(71580, 'Benedict Cumberbatch', 'https://commons.wikimedia.org/wiki/Special:FilePath/Benedict_Cumberbatch-67555.jpg'),
(72129, 'Jennifer Lawrence', 'https://commons.wikimedia.org/wiki/Special:FilePath/Causeway_02_(52359107768)_(cropped).jpg'),
(73457, 'Chris Pratt', 'https://commons.wikimedia.org/wiki/Special:FilePath/Chris_Pratt_Jurassic_World_Fallen_Kingdom_Japan_Premiere_Red_Carpet_(3x4_cropped).jpg'),
(73968, 'Henry Cavill', 'https://commons.wikimedia.org/wiki/Special:FilePath/Henry_Cavill_(48417913146)_(cropped).jpg'),
(74541, 'Corey Stoll', 'https://commons.wikimedia.org/wiki/Special:FilePath/Corey_Stoll_by_Gage_Skidmore.jpg'),
(74568, 'Chris Hemsworth', 'https://commons.wikimedia.org/wiki/Special:FilePath/Chris_Hemsworth_-_Crime_101.jpg'),
(76512, 'Jason Clarke', 'https://commons.wikimedia.org/wiki/Special:FilePath/Jason_Clarke_A_House_of_Dynamite-51_(cropped).jpg'),
(76788, 'Dev Patel', 'https://commons.wikimedia.org/wiki/Special:FilePath/Dev_Patel_(29870651654).jpg'),
(76793, 'Irrfan Khan', 'https://commons.wikimedia.org/wiki/Special:FilePath/Irrfan_Khan_still2.jpg'),
(77277, 'Nate Parker', 'https://commons.wikimedia.org/wiki/Special:FilePath/Nate_Parker_2014.jpg'),
(77335, 'Ben Mendelsohn', 'https://commons.wikimedia.org/wiki/Special:FilePath/Ben_Mendelsohn_by_Gage_Skidmore.jpg'),
(78062, 'Aml Ameen', 'https://commons.wikimedia.org/wiki/Special:FilePath/Aml_Ameen_(cropped).jpg'),
(78324, 'Jamie Chung', 'https://commons.wikimedia.org/wiki/Special:FilePath/Jamie_Chung_2012_Shankbone.JPG'),
(78452, 'Gina Carano', 'https://commons.wikimedia.org/wiki/Special:FilePath/Gina_Carano.jpg'),
(80352, 'Noel Fisher', 'https://commons.wikimedia.org/wiki/Special:FilePath/%D0%9D%D0%BE%D1%8D%D0%BB%D1%8C_%D0%A4%D0%B8%D1%88%D0%B5%D1%80.png'),
(80602, 'Tyler Perry', 'https://commons.wikimedia.org/wiki/Special:FilePath/TylerPerry-byPhilipRomano.jpg'),
(81685, 'Frank Grillo', 'https://commons.wikimedia.org/wiki/Special:FilePath/Frank_Grillo_by_Gage_Skidmore_2.jpg'),
(82093, 'Daniel Henney', 'https://commons.wikimedia.org/wiki/Special:FilePath/20240514_Daniel_Henney_02.jpg'),
(82191, 'Sharlto Copley', 'https://commons.wikimedia.org/wiki/Special:FilePath/Sharlto_Copley_on_the_Green_Carpet_at_the_2025_Zurich_Film_Festival_01.jpg'),
(83002, 'Jessica Chastain', 'https://commons.wikimedia.org/wiki/Special:FilePath/Jessica_Chastain-64631_(cropped).jpg'),
(84497, 'Aaron Paul', 'https://commons.wikimedia.org/wiki/Special:FilePath/Aaron_Paul_-_AMC_The_Grove_-_Ash.jpg'),
(85718, 'Allen Leech', 'https://commons.wikimedia.org/wiki/Special:FilePath/Allen_Leech_at_September_2025_Downton_Abbey_The_Grand_Finale_Premiere_in_New_York_(cropped).jpg'),
(90633, 'Gal Gadot', 'https://commons.wikimedia.org/wiki/Special:FilePath/Gal_Gadot_by_Gage_Skidmore_3.jpg'),
(91520, 'Michiel Huisman', 'https://commons.wikimedia.org/wiki/Special:FilePath/Michielhuisman2015_(cropped).jpg'),
(92404, 'Joel Kinnaman', 'https://commons.wikimedia.org/wiki/Special:FilePath/Joel_Kinnaman_(28494159712)_(cropped).jpg'),
(93210, 'Domhnall Gleeson', 'https://commons.wikimedia.org/wiki/Special:FilePath/Domhnall_Gleeson_-_Walk_of_Fame.jpg'),
(93491, 'Will Poulter', 'https://commons.wikimedia.org/wiki/Special:FilePath/Will_Poulter_Sundance_2026_(cropped2).jpg'),
(94185, 'Shailene Woodley', 'https://commons.wikimedia.org/wiki/Special:FilePath/Shailene_Woodley_at_82nd_Venice_International_Film_Festival-2_(cropped).jpg'),
(95047, 'Graham McTavish', 'https://commons.wikimedia.org/wiki/Special:FilePath/Graham_McTavish_at_2025_San_Diego_Comic-Con.jpg'),
(95101, 'Charlie Day', 'https://commons.wikimedia.org/wiki/Special:FilePath/Charlie_Day_(9365896600)_(cropped)_2.jpg'),
(96066, 'Liam Hemsworth', 'https://commons.wikimedia.org/wiki/Special:FilePath/Independence_Day-_Resurgence_Japan_Premiere-_Liam_Hemsworth_%26_Jeff_Goldblum_(28453569402)_(cropped).jpg'),
(97604, 'Kevin Rahm', 'https://commons.wikimedia.org/wiki/Special:FilePath/Kevin_Rahm_2009.jpg'),
(109513, 'Alexandra Daddario', 'https://commons.wikimedia.org/wiki/Special:FilePath/Alexandra_Daddario_Eva_Rinaldi_Photography_(1)_(34571221352).jpg'),
(115150, 'Kaya Scodelario', 'https://commons.wikimedia.org/wiki/Special:FilePath/Kaya_Scodelario_at_the_2025_Toronto_International_Film_Festival_(cropped).jpg'),
(118545, 'Dakota Johnson', 'https://commons.wikimedia.org/wiki/Special:FilePath/Dakota_Johnson_at_the_2025_Cannes_Film_Festival_(cropped).jpg'),
(121529, 'Lu00e9a Seydoux', 'https://commons.wikimedia.org/wiki/Special:FilePath/L%C3%A9a_Seydoux_-_ALPHAGANG_-_TIFF_2026.jpg'),
(122889, 'Dane DeHaan', 'https://commons.wikimedia.org/wiki/Special:FilePath/Dane_DeHaan_2018.png'),
(128645, 'Archie Panjabi', 'https://commons.wikimedia.org/wiki/Special:FilePath/Archie_Panjabi_2015.jpg'),
(129104, 'Melissa Benoist', 'https://commons.wikimedia.org/wiki/Special:FilePath/Melissa_Benoist_(48477063086)_(cropped).jpg'),
(132712, 'Keir Gilchrist', 'https://commons.wikimedia.org/wiki/Special:FilePath/Keir_Gilchrist.jpg'),
(133980, 'Jake Weary', 'https://resizing.flixster.com/7FrfDPgU7xMqSc9VITcmi7nOa0I%3D/648x810/v1.bjsxMTQzMzYyO2o7MTgzNzM7MTIwMDs2NDg7ODEw'),
(139549, 'Rory Kinnear', 'https://commons.wikimedia.org/wiki/Special:FilePath/Rory_Kinnear_2012_(cropped).jpg'),
(163139, 'Ben Reed', 'https://m.media-amazon.com/images/M/MV5BNDZjZjljZjUtNDczMS00ZGEwLTkyNjUtZTYzMzdkOTcxYzVhXkEyXkFqcGc%40._V1_.jpg'),
(169200, 'Phyllis Smith', 'https://commons.wikimedia.org/wiki/Special:FilePath/Phyllis_Smith_FOX_2_St._Louis_(cropped).JPG'),
(220448, 'Paul Anderson', 'https://commons.wikimedia.org/wiki/Special:FilePath/Paul_Anderson_2026_(55268093833)_(cropped).jpg'),
(221581, 'Rebel Wilson', 'https://commons.wikimedia.org/wiki/Special:FilePath/Rebel_Wilson_-_Girl_Group_-_TIFF_2026.jpg'),
(222130, 'Eloise Mumford', 'https://commons.wikimedia.org/wiki/Special:FilePath/Eloise_Mumford.jpg'),
(223012, 'Jayson Blair', 'https://commons.wikimedia.org/wiki/Special:FilePath/Jayson_Blair_at_PaleyFest_2013.jpg'),
(224181, 'Jai Courtney', 'https://commons.wikimedia.org/wiki/Special:FilePath/Jai_Courtney_(27984977373)_(cropped).jpg'),
(227454, 'Alicia Vikander', 'https://commons.wikimedia.org/wiki/Special:FilePath/Alicia_Vikander_-_Tokyo_International_Film_Festival_2019_(49013506278)_(cropped).jpg'),
(230680, 'Douglas Booth', 'https://commons.wikimedia.org/wiki/Special:FilePath/Douglas_Booth_-_February_2011_-_crop.jpg'),
(234352, 'Margot Robbie', 'https://commons.wikimedia.org/wiki/Special:FilePath/Margot_Robbie_Wuthering_Heights_premiere_(cropped).jpg'),
(512991, 'Richard Madden', 'https://commons.wikimedia.org/wiki/Special:FilePath/Richard_Madden_(48462874707)_(cropped).jpg'),
(515510, 'Ryan Potter', 'https://commons.wikimedia.org/wiki/Special:FilePath/Ryan_Potter_talks_to_LA_Teen_Festival_about_Supah_Ninjas.jpg'),
(527393, 'Dylan O\'Brien', 'https://commons.wikimedia.org/wiki/Special:FilePath/Dylan_O%27Brien_at_TIFF_2026-35_(cropped).jpg'),
(543530, 'Dave Bautista', 'https://commons.wikimedia.org/wiki/Special:FilePath/Dave_Bautista_Photo_Op_GalaxyCon_Minneapolis_2019.jpg'),
(587020, 'Theo James', 'https://commons.wikimedia.org/wiki/Special:FilePath/Theo_James_Divergent_premiere.jpg'),
(933238, 'Rebecca Ferguson', 'https://commons.wikimedia.org/wiki/Special:FilePath/Rebecca_Ferguson_A_House_of_Dynamite-67_(cropped2).jpg'),
(965224, 'Thomas Robinson', ''),
(970216, 'Austin Stowell', 'https://commons.wikimedia.org/wiki/Special:FilePath/Austin_Stowell-DolphinTale_(cropped).jpg'),
(985040, 'Yolandi Visser', 'https://commons.wikimedia.org/wiki/Special:FilePath/2019_RiP_Die_Antwoord_-_by_2eight_-_ZSC2971_(cropped).jpg'),
(985041, 'Ninja', 'https://commons.wikimedia.org/wiki/Special:FilePath/Ninja_interview_with_Xeni_Jardin_2015_02_(cropped).jpg'),
(996701, 'Miles Teller', 'https://commons.wikimedia.org/wiki/Special:FilePath/Miles_Teller_TIFF_2025_(3x4_cropped).png'),
(1007683, 'Jack Reynor', 'https://commons.wikimedia.org/wiki/Special:FilePath/The_Peripheral_NYCC_2022_28.jpg'),
(1016168, 'Lily James', 'https://commons.wikimedia.org/wiki/Special:FilePath/Lily_James_portrait_from_TIFF_2026_(cropped).jpg'),
(1047649, 'Ed Skrein', 'https://commons.wikimedia.org/wiki/Special:FilePath/Ed_Skrein_by_Gage_Skidmore.jpg'),
(1055230, 'Raffey Cassidy', 'https://commons.wikimedia.org/wiki/Special:FilePath/Raffey_Cassidy_on_the_Tomorrowland_panel_at_MCM_London_Comic_Con_(cropped).jpg'),
(1056053, 'Josh Helman', 'https://osn-artwork.anghcdn.co/crew_profile_2102/crew_artwork_1thwLjrgvFv7ifjyVtTKQh23OCh.jpg'),
(1094091, 'Maika Monroe', 'https://commons.wikimedia.org/wiki/Special:FilePath/Maika_Monroe_June_2016_(2).jpg'),
(1108907, 'Nick Robinson', 'https://commons.wikimedia.org/wiki/Special:FilePath/Nick_Robinson_interview_2018_left.jpg'),
(1159982, 'Ansel Elgort', 'https://commons.wikimedia.org/wiki/Special:FilePath/Ansel_Elgort_in_2019.jpg'),
(1172147, 'Daniel Zovatto', 'https://commons.wikimedia.org/wiki/Special:FilePath/Daniel_Zovatto%2C_actor%2C_at_83nd_Venice_International_Film_Festival_in_Venice%2C_Italy.-11_(cropped).jpg'),
(1208406, 'Zou00eb Borde', ''),
(1210610, 'Olivia Luccardi', 'https://commons.wikimedia.org/wiki/Special:FilePath/Olivia_Luccardi_The_Best_You_Can-02_(cropped).jpg'),
(1223786, 'Emilia Clarke', 'https://commons.wikimedia.org/wiki/Special:FilePath/Emilia_Clarke_at_the_2023_Harper%27s_Bazaar_Women_of_the_Year_Awards.jpg'),
(1254583, 'Jamie Dornan', 'https://commons.wikimedia.org/wiki/Special:FilePath/Jamie_Dornan_January_2013.jpg'),
(1308445, 'Carrie Coon', 'https://commons.wikimedia.org/wiki/Special:FilePath/Carrie_Coon_portrait_at_TIFF_2026.jpg'),
(1310760, 'Ki Hong Lee', 'https://commons.wikimedia.org/wiki/Special:FilePath/Ki_Hong_Lee_by_Gage_Skidmore.jpg'),
(1389339, 'Blake Cooper', 'https://pics.filmaffinity.com/blake_cooper-247694146566979-nm_large.jpg'),
(1414734, 'Neel Sethi', 'https://imgix.bustle.com/rehost/2016/9/13/f49fbc89-a767-457e-b9ab-f0a9213767db.png?crop=faces&fit=crop&fm=jpg&h=1200&w=1200'),
(1457238, 'Sonoya Mizuno', 'https://ntvb.tmsimg.com/assets/assets/804769_v9_bc.jpg'),
(1530518, 'Cole Konis', '');

-- --------------------------------------------------------

--
-- Table structure for table `production_company`
--

CREATE TABLE `production_company` (
  `company_id` int NOT NULL,
  `company_name` varchar(200) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

--
-- Dumping data for table `production_company`
--

INSERT INTO `production_company` (`company_id`, `company_name`) VALUES
(2, 'Walt Disney Pictures'),
(3, 'Pixar Animation Studios'),
(4, 'Paramount Pictures'),
(5, 'Columbia Pictures'),
(11, 'WingNut Films'),
(12, 'New Line Cinema'),
(13, 'Universal Studios'),
(14, 'Miramax Films'),
(33, 'Universal Pictures'),
(56, 'Amblin Entertainment'),
(79, 'Village Roadshow Pictures'),
(126, 'Lakeshore Entertainment'),
(171, 'Malpaso Productions'),
(174, 'Warner Bros. Pictures'),
(264, 'Studio Babelsberg'),
(284, 'DNA Films'),
(290, 'Ingenious Media'),
(306, 'Twentieth Century Fox Film Corporation'),
(333, 'Original Film'),
(420, 'Marvel Studios'),
(429, 'DC Comics'),
(431, 'Donners\' Company'),
(435, 'Di Bonaventura Pictures'),
(436, '1492 Pictures'),
(444, 'Dune Entertainment'),
(450, 'Anarchos Productions'),
(491, 'Summit Entertainment'),
(507, 'Atlas Entertainment'),
(508, 'Regency Enterprises'),
(521, 'DreamWorks Animation'),
(562, 'Appian Way'),
(694, 'StudioCanal'),
(729, 'Why Not Productions'),
(737, 'Sidney Kimmel Entertainment'),
(923, 'Legendary Pictures'),
(1115, 'M6 Films'),
(1632, 'Lionsgate'),
(1645, 'Scott Free Productions'),
(1885, 'Silver Pictures'),
(2266, 'Bold Films'),
(2348, 'Nickelodeon Movies'),
(2481, 'Platinum Dunes'),
(2531, 'Media Rights Capital'),
(2537, 'Kennedy Miller Productions'),
(2575, '21 Laps Entertainment'),
(2608, 'Happy Madison Productions'),
(2735, 'Mid Atlantic Films'),
(3036, 'Walt Disney Studios Motion Pictures'),
(3172, 'Blumhouse Productions'),
(3341, 'Fuji Television Network'),
(3672, 'Gotham Group'),
(3823, 'TF1 Films Production'),
(5358, 'Canal+'),
(5420, 'Color Force'),
(5726, 'Universal Pictures International (UPI)'),
(6125, 'Walt Disney Animation Studios'),
(6194, 'Warner Bros.'),
(6277, 'Skydance Productions'),
(6363, 'BenderSpink'),
(6408, 'International Traders'),
(6452, 'Dentsu'),
(6704, 'Illumination Entertainment'),
(6877, 'Grive Productions'),
(6896, 'EuropaCorp'),
(7076, 'Chernin Entertainment'),
(7154, 'One Race Films'),
(7297, 'Fairview Entertainment'),
(7413, '3Foot7'),
(7431, 'Sony Pictures Entertainment (SPE)'),
(7505, 'Marvel Entertainment'),
(8411, 'Metro-Goldwyn-Mayer (MGM)'),
(8569, 'Dayday Films'),
(8714, 'Northern Lights Films'),
(8870, 'CatchPlay'),
(9015, 'Worldview Entertainment'),
(9168, 'Bad Hat Harry Productions'),
(9349, 'Film4'),
(9993, 'DC Entertainment'),
(9995, 'Cruel & Unusual Films'),
(9996, 'Syncopy'),
(10039, 'Anonymous Content'),
(10104, 'New Regency Pictures'),
(10146, 'Focus Features'),
(10227, 'Mandeville Films'),
(10611, 'Cinu00e9+'),
(10761, 'Danjaq'),
(10807, 'Troublemaker Studios'),
(11005, 'AR Films'),
(11006, 'Aldamisa Entertainment'),
(11029, 'QED International'),
(11261, 'M6'),
(11307, 'The Donners\' Company'),
(11413, 'China Movie Channel'),
(11461, 'Bad Robot'),
(11801, 'Trigger Street Productions'),
(12292, 'Temple Hill Entertainment'),
(13184, 'Annapurna Pictures'),
(13241, 'Demarest Films'),
(13769, 'Lynda Obst Productions'),
(13796, 'Hong Kong Alpha Motion Pictures Co.'),
(14440, 'Red Wagon Entertainment'),
(15357, 'Prime Focus'),
(15829, 'Pacific Standard'),
(16312, 'Crave Films'),
(16314, 'Roth Films'),
(18209, 'Alpha Core'),
(19551, 'Marvel Enterprises'),
(20154, 'Mad Hatter Entertainment'),
(20478, 'Moving Picture Company (MPC)'),
(20656, 'Babieka'),
(20664, 'Anton Capital Entertainment (ACE)'),
(21777, 'TC Productions'),
(22107, 'Sierra/Affinity'),
(22123, 'TF1'),
(22146, 'Black Bear Pictures'),
(22213, 'TSG Entertainment'),
(22826, 'Hasbro Studios'),
(23616, 'Cinu00e9+'),
(24049, 'Sierra / Affinity'),
(24097, 'NeoReel'),
(26387, 'LOVEFiLM International'),
(26995, 'Animal Kingdom'),
(27551, 'Michael De Luca Productions'),
(28732, 'RatPac Entertainment'),
(28788, 'Genre Films'),
(29076, 'Solipsist Film'),
(31076, 'Simon Kinberg Productions'),
(31828, 'Avi Arad Productions'),
(32157, 'Right of Way Films'),
(34034, 'LStar Capital'),
(34081, 'Flynn Picture Company'),
(37336, 'Down Productions'),
(38145, 'Bristol Automotive'),
(38833, 'Ian Bryce Productions'),
(39649, 'Huayi Brothers Media'),
(40890, 'China Film Co.'),
(41077, 'A24'),
(41624, 'RatPac-Dune Entertainment'),
(41658, 'Residaco'),
(46339, 'Beagle Pug Films'),
(47169, 'Le Grisbi Productions'),
(47354, '5150 Action'),
(47706, 'Allison Shearmur Productions'),
(52184, 'Volcano Films'),
(52660, 'M Productions'),
(52739, 'Two Flints'),
(53462, 'Matt Tolmach Productions'),
(53638, 'Ollin Studio'),
(54850, 'Bulletproof Cupid'),
(57408, 'Mad Chance Productions'),
(57409, '22 & Indiana Pictures'),
(59778, 'A113'),
(60682, 'Artemple - Hollywood'),
(69434, 'B24'),
(69484, 'Alibaba Pictures Group'),
(69485, 'Odin'),
(76043, 'Revolution Sun Studios'),
(77845, 'Monarchy Enterprises S.a.r.l.'),
(78091, 'Kinberg Genre'),
(82819, 'Skydance Media'),
(84424, 'Vita-Ray Dutch Productions (III)'),
(84425, 'Deluxe Digital Studios'),
(86352, 'Quu00e9bec Production Services Tax Credit'),
(86655, 'Media Rights Capital (MRC)'),
(87854, 'Taken 3'),
(87857, 'Abu Dhabi Film Commission'),
(87858, 'Colorado Office of Film, Television & Media');

-- --------------------------------------------------------

--
-- Table structure for table `production_country`
--

CREATE TABLE `production_country` (
  `movie_id` int DEFAULT NULL,
  `country_id` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

--
-- Dumping data for table `production_country`
--

INSERT INTO `production_country` (`movie_id`, `country_id`) VALUES
(189, 214),
(76341, 133),
(76341, 214),
(76757, 214),
(82702, 214),
(87101, 214),
(91314, 214),
(98566, 214),
(99861, 214),
(102382, 214),
(102651, 214),
(102899, 214),
(118340, 162),
(118340, 214),
(119450, 214),
(122917, 195),
(122917, 214),
(127585, 162),
(127585, 214),
(131631, 214),
(131634, 151),
(131634, 214),
(135397, 214),
(147441, 158),
(147441, 162),
(147441, 214),
(150540, 214),
(150689, 162),
(150689, 214),
(157336, 142),
(157336, 214),
(157336, 162),
(157350, 214),
(158852, 214),
(168259, 177),
(168259, 214),
(177572, 214),
(177677, 146),
(177677, 214),
(181533, 162),
(181533, 214),
(190859, 214),
(194662, 214),
(198184, 190),
(198184, 215),
(198184, 214),
(198663, 214),
(205596, 162),
(206647, 162),
(206647, 214),
(209112, 214),
(210577, 214),
(211672, 214),
(216015, 214),
(225574, 161),
(225574, 162),
(225574, 214),
(227159, 214),
(228150, 162),
(228150, 214),
(228150, 146),
(238636, 161),
(238636, 214),
(240832, 161),
(240832, 214),
(242582, 214),
(244786, 214),
(246655, 214),
(254128, 142),
(254128, 214),
(254128, 133),
(257344, 214),
(260346, 161),
(260346, 214),
(262500, 214),
(262504, 214),
(264660, 162),
(270303, 214),
(270946, 214),
(271110, 214),
(278927, 162),
(278927, 214),
(281957, 142),
(281957, 166),
(281957, 212),
(281957, 214),
(286217, 214),
(293660, 214),
(293863, 214),
(294254, 214),
(297761, 214);

-- --------------------------------------------------------

--
-- Table structure for table `requests`
--

CREATE TABLE `requests` (
  `id` int NOT NULL,
  `user_id` int NOT NULL,
  `trip_id` int DEFAULT NULL,
  `nama_barang` varchar(150) NOT NULL,
  `perkiraan_harga` decimal(12,2) NOT NULL,
  `catatan` text,
  `foto_referensi` varchar(255) DEFAULT NULL,
  `status` enum('Menunggu','ACC','Ditolak') NOT NULL DEFAULT 'Menunggu',
  `stok_disetujui` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `requests`
--

INSERT INTO `requests` (`id`, `user_id`, `trip_id`, `nama_barang`, `perkiraan_harga`, `catatan`, `foto_referensi`, `status`, `stok_disetujui`) VALUES
(1, 2, 1, 'Sushi Roll Mini', 90000.00, 'Varian salmon', 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=400&q=80', 'Menunggu', 0),
(2, 3, 1, 'Pocky Matcha', 35000.00, 'Isi 2 pack', 'https://images.unsplash.com/photo-1621236378699-8597fee6a1ce?auto=format&fit=crop&w=400&q=80', 'Menunggu', 0);

-- --------------------------------------------------------

--
-- Table structure for table `trips`
--

CREATE TABLE `trips` (
  `id` int NOT NULL,
  `user_id` int NOT NULL,
  `nama_trip` varchar(150) NOT NULL,
  `lokasi_tujuan` varchar(150) NOT NULL,
  `tgl_berangkat` date NOT NULL,
  `tgl_kembali` date NOT NULL,
  `status` enum('Aktif','Live','Selesai') NOT NULL DEFAULT 'Aktif'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `trips`
--

INSERT INTO `trips` (`id`, `user_id`, `nama_trip`, `lokasi_tujuan`, `tgl_berangkat`, `tgl_kembali`, `status`) VALUES
(1, 1, 'Tokyo Spring Trip', 'Tokyo, Jepang', '2026-04-12', '2026-04-20', 'Live'),
(2, 1, 'Seoul Beauty Run', 'Seoul, Korea Selatan', '2026-05-01', '2026-05-08', 'Aktif');

-- --------------------------------------------------------

--
-- Table structure for table `trip_checkins`
--

CREATE TABLE `trip_checkins` (
  `id` int NOT NULL,
  `trip_id` int NOT NULL,
  `jastiper_id` int NOT NULL,
  `nama_lokasi` varchar(150) NOT NULL,
  `latitude` decimal(10,8) NOT NULL,
  `longitude` decimal(11,8) NOT NULL,
  `foto_selfie_url` varchar(255) DEFAULT NULL,
  `waktu_checkin` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `trip_checkins`
--

INSERT INTO `trip_checkins` (`id`, `trip_id`, `jastiper_id`, `nama_lokasi`, `latitude`, `longitude`, `foto_selfie_url`, `waktu_checkin`) VALUES
(1, 1, 1, 'Tokyo Banana Store Haneda', 35.54940000, 139.77980000, 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80', '11:05'),
(2, 1, 1, 'Don Quijote Shibuya', 35.65950000, 139.70050000, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80', '14:20');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int NOT NULL,
  `nama` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('Penitip','Jastiper') NOT NULL DEFAULT 'Penitip',
  `saldo` decimal(12,2) NOT NULL DEFAULT '350000.00'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `nama`, `email`, `password`, `role`, `saldo`) VALUES
(1, 'Kevin Jastiper', 'kevin@jastipgo.com', '123456', 'Jastiper', 1250000.00),
(2, 'Rani Wijaya', 'rani@email.com', '123456', 'Penitip', 350000.00),
(3, 'Dimas Pratama', 'dimas@email.com', '123456', 'Penitip', 500000.00);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nama_kategori` (`nama_kategori`);

--
-- Indexes for table `country`
--
ALTER TABLE `country`
  ADD PRIMARY KEY (`country_id`);

--
-- Indexes for table `department`
--
ALTER TABLE `department`
  ADD PRIMARY KEY (`department_id`);

--
-- Indexes for table `gender`
--
ALTER TABLE `gender`
  ADD PRIMARY KEY (`gender_id`);

--
-- Indexes for table `genre`
--
ALTER TABLE `genre`
  ADD PRIMARY KEY (`genre_id`);

--
-- Indexes for table `items`
--
ALTER TABLE `items`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `item_categories`
--
ALTER TABLE `item_categories`
  ADD PRIMARY KEY (`item_id`,`category_id`);

--
-- Indexes for table `keyword`
--
ALTER TABLE `keyword`
  ADD PRIMARY KEY (`keyword_id`);

--
-- Indexes for table `language`
--
ALTER TABLE `language`
  ADD PRIMARY KEY (`language_id`);

--
-- Indexes for table `language_role`
--
ALTER TABLE `language_role`
  ADD PRIMARY KEY (`role_id`);

--
-- Indexes for table `movie`
--
ALTER TABLE `movie`
  ADD PRIMARY KEY (`movie_id`);

--
-- Indexes for table `movie_cast`
--
ALTER TABLE `movie_cast`
  ADD KEY `fk_mca_movie` (`movie_id`),
  ADD KEY `fk_mca_per` (`person_id`),
  ADD KEY `fk_mca_gender` (`gender_id`);

--
-- Indexes for table `movie_company`
--
ALTER TABLE `movie_company`
  ADD KEY `fk_mc_movie` (`movie_id`),
  ADD KEY `fk_mc_comp` (`company_id`);

--
-- Indexes for table `movie_genres`
--
ALTER TABLE `movie_genres`
  ADD KEY `fk_mg_movie` (`movie_id`),
  ADD KEY `fk_mg_genre` (`genre_id`);

--
-- Indexes for table `movie_keywords`
--
ALTER TABLE `movie_keywords`
  ADD KEY `fk_mk_movie` (`movie_id`),
  ADD KEY `fk_mk_keyword` (`keyword_id`);

--
-- Indexes for table `movie_languages`
--
ALTER TABLE `movie_languages`
  ADD KEY `fk_ml_movie` (`movie_id`),
  ADD KEY `fk_ml_lang` (`language_id`),
  ADD KEY `fk_ml_role` (`language_role_id`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `order_code` (`order_code`);

--
-- Indexes for table `order_details`
--
ALTER TABLE `order_details`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `person`
--
ALTER TABLE `person`
  ADD PRIMARY KEY (`person_id`);

--
-- Indexes for table `production_company`
--
ALTER TABLE `production_company`
  ADD PRIMARY KEY (`company_id`);

--
-- Indexes for table `production_country`
--
ALTER TABLE `production_country`
  ADD KEY `fk_pc_movie` (`movie_id`),
  ADD KEY `fk_pc_country` (`country_id`);

--
-- Indexes for table `requests`
--
ALTER TABLE `requests`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `trips`
--
ALTER TABLE `trips`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `trip_checkins`
--
ALTER TABLE `trip_checkins`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `country`
--
ALTER TABLE `country`
  MODIFY `country_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=255;

--
-- AUTO_INCREMENT for table `department`
--
ALTER TABLE `department`
  MODIFY `department_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `items`
--
ALTER TABLE `items`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `language`
--
ALTER TABLE `language`
  MODIFY `language_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=24702;

--
-- AUTO_INCREMENT for table `movie`
--
ALTER TABLE `movie`
  MODIFY `movie_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=459489;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `order_details`
--
ALTER TABLE `order_details`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `requests`
--
ALTER TABLE `requests`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `trips`
--
ALTER TABLE `trips`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `trip_checkins`
--
ALTER TABLE `trip_checkins`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `movie_cast`
--
ALTER TABLE `movie_cast`
  ADD CONSTRAINT `fk_mca_gender` FOREIGN KEY (`gender_id`) REFERENCES `gender` (`gender_id`),
  ADD CONSTRAINT `fk_mca_movie` FOREIGN KEY (`movie_id`) REFERENCES `movie` (`movie_id`),
  ADD CONSTRAINT `fk_mca_per` FOREIGN KEY (`person_id`) REFERENCES `person` (`person_id`);

--
-- Constraints for table `movie_company`
--
ALTER TABLE `movie_company`
  ADD CONSTRAINT `fk_mc_comp` FOREIGN KEY (`company_id`) REFERENCES `production_company` (`company_id`),
  ADD CONSTRAINT `fk_mc_movie` FOREIGN KEY (`movie_id`) REFERENCES `movie` (`movie_id`);

--
-- Constraints for table `movie_genres`
--
ALTER TABLE `movie_genres`
  ADD CONSTRAINT `fk_mg_genre` FOREIGN KEY (`genre_id`) REFERENCES `genre` (`genre_id`),
  ADD CONSTRAINT `fk_mg_movie` FOREIGN KEY (`movie_id`) REFERENCES `movie` (`movie_id`);

--
-- Constraints for table `movie_keywords`
--
ALTER TABLE `movie_keywords`
  ADD CONSTRAINT `fk_mk_keyword` FOREIGN KEY (`keyword_id`) REFERENCES `keyword` (`keyword_id`),
  ADD CONSTRAINT `fk_mk_movie` FOREIGN KEY (`movie_id`) REFERENCES `movie` (`movie_id`);

--
-- Constraints for table `movie_languages`
--
ALTER TABLE `movie_languages`
  ADD CONSTRAINT `fk_ml_lang` FOREIGN KEY (`language_id`) REFERENCES `language` (`language_id`),
  ADD CONSTRAINT `fk_ml_movie` FOREIGN KEY (`movie_id`) REFERENCES `movie` (`movie_id`),
  ADD CONSTRAINT `fk_ml_role` FOREIGN KEY (`language_role_id`) REFERENCES `language_role` (`role_id`);

--
-- Constraints for table `production_country`
--
ALTER TABLE `production_country`
  ADD CONSTRAINT `fk_pc_country` FOREIGN KEY (`country_id`) REFERENCES `country` (`country_id`),
  ADD CONSTRAINT `fk_pc_movie` FOREIGN KEY (`movie_id`) REFERENCES `movie` (`movie_id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
