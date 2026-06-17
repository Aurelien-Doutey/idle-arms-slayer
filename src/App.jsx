import { useState, useEffect, useRef} from "react"
import { Analytics } from "@vercel/analytics/react"
import Weapon from "./components/weapons"
import Hero from "./components/heroes"
import "./App.css"

// ====================
// Zone Configuration
// Contains all zone data used by the game
// ====================

const ZONES = {
    1: { hp: 50, gold: 5, bgcolor: "#008120", img: "images/orc.svg" },
    2: { hp: 100, gold: 10, bgcolor: "#62238b", img: "images/spider.svg" },
    3: { hp: 200, gold: 20, bgcolor: "#005bb1", img: "images/werewolf.svg" },
    4: { hp: 500, gold: 50, bgcolor: "#461f1f", img: "images/grim-reaper.svg" },
    5: { hp: 1000, gold: 100, bgcolor: "#7e0000", img: "images/centaur.svg" }
}

function App() {

    // Player's current gold amount
    const [gold, setGold] = useState(100)

    // ====================
    // Zone 
    // ====================

    const [zone, setZone] = useState(1)

    const [zoneProgress, setZoneProgress] = useState({})
    
    const MONSTERS_TO_CLEAR = 10
    const zoneKills = zoneProgress[zone] || 0
    const isZoneComplete = zoneKills >= MONSTERS_TO_CLEAR

    const [monster, setMonster] = useState({
        hp: 100,
        maxHp: 100,
        gold: 10
    })

    // ====================
    // Menu
    // ====================

    const [showMenu, setShowMenu] = useState(false)
    const [showStats, setShowStats] = useState(false)

    // ====================
    // Statistics
    // ====================

    const [totalGoldEarned, setTotalGoldEarned] = useState(0)
    const [monstersKilled, setMonstersKilled] = useState(0)
    const [totalClicks, setTotalClicks] = useState(0)
    const [timePlayed, setTimePlayed] = useState(0)

    // ====================
    // Player Stats
    // ====================

    const [criticalHits, setCriticalHits] = useState(0)
    const [doubleHits, setDoubleHits] = useState(0)

    // Current weapon used for attacks
    const [selectedWeapon, setSelectedWeapon] = useState("stick")
    
    // ====================
    // Heroes
    // ====================
    
    const [villager, setVillager] = useState({
        level: 0,
        cost: 10,
        power: 1
    })
    
    const [witch, setWitch] = useState({
        level: 0,
        cost: 100,
        power: 10
    })
    
    const [knight, setKnight] = useState({
        level: 0,
        cost: 500,
        power: 30
    })
    
    // ====================
    // Weapons
    // ====================
    
    const [stick, setStick] = useState({
        level: 0,
        cost: 10,
        power: 1,
        effect: {
            doubleHitChance: 0
        }
    })

    const [sword, setSword] = useState({
        level: 0,
        cost: 100,
        power: 5,
        effect: {
            goldBonus: 0
        }
    })
    
    const [axe, setAxe] = useState({
        level: 0,
        cost: 500,
        power: 20,
        effect: {
            critChance: 0
        }
    })

    // ====================
    // DPS
    // ====================
    
    // Calculates total idle DPS from all heroes
    const getIdleDamage = () => {
        return (
            villager.level * villager.power + witch.level * witch.power + knight.level * knight.power
        )
    }

    const dps = getIdleDamage()

    // ====================
    // Floating Text
    // ====================
    
    const [floatingTexts, setFloatingTexts] = useState([])
    
    // Spawns a temporary floating text on screen (damage, gold bonus, etc.)
    function spawnFloatingText(value, x, y, delay = 0, type = "") {

        const id = crypto.randomUUID()
        const text = {id, value, x, y, type}

        setFloatingTexts(prev => [...prev, text])

        setTimeout(() => {
            setFloatingTexts(prev =>
                prev.filter(t => t.id !== id)
            )
        }, 800)
    }

    // ====================
    // Upgrade Functions
    // ====================

    // Buys one villager level if the player has enough gold
    function upgradeVillager() {
        if (gold >= villager.cost) {
            setGold(g => g - villager.cost)
            setVillager(prev => ({
                ...prev,
                level: prev.level + 1,
                cost: prev.cost + 10
            }))
        }
    }

    // Buys one witch level if the player has enough gold
    function upgradeWitch() {
        if (gold >= witch.cost) {
            setGold(g => g - witch.cost)   
            setWitch(prev => ({
                ...prev,
                level: prev.level + 1,
                cost: prev.cost + 50
            }))
        }
    }

    // Buys one knight level if the player has enough gold
    function upgradeKnight() {
        if (gold >= knight.cost) {
            setGold(g => g - knight.cost)
            setKnight(prev => ({
                ...prev,
                level: prev.level + 1,
                cost: prev.cost + 250
            }))
        }
    }   

    // Buys one stick level and increases its double-hit chance
    function upgradeStick() {
        if (gold >= stick.cost) {
            setGold(g => g - stick.cost)
            setStick(prev => ({
                ...prev,
                level: prev.level + 1,
                cost: prev.cost + 5,
                effect: {
                    doubleHitChance: prev.effect.doubleHitChance + 2
                }
            }))
        }
    }   

    // Buys one sword level and increases its gold bonus
    function upgradeSword() {
        if (gold >= sword.cost) {
            setGold(g => g - sword.cost)
            setSword(prev => ({
                ...prev,
                level: prev.level + 1,
                cost: prev.cost + 50,
                effect: {
                    goldBonus: prev.effect.goldBonus + 1
                }
            }))
        }
    }

    // Buys one axe level and increases its crit chance
    function upgradeAxe() {
        if (gold >= axe.cost) {
            setGold(g => g - axe.cost)
            setAxe(prev => ({
                ...prev,
                level: prev.level + 1,
                cost: prev.cost + 250,
                effect: {
                    critChance: prev.effect.critChance + 2
                }
            }))
        }
    }

    // Adds gold to the player's total
    function giveGold(amount) {
        setGold(g => g + amount)
    }

    // Moves to the next zone if the current one is cleared
    function nextZone() {
        if (zoneKills < MONSTERS_TO_CLEAR) return
        setZone(prev => prev + 1)
    }

    // Moves back to the previous zone (never below zone 1)
    function prevZone() {
        setZone(prev => Math.max(1, prev - 1))
    }

    // Handles monster death: gives gold, updates stats, spawns next monster
    function killMonster() {
        let gold = monster.gold

        if (selectedWeapon === "sword") {
            gold += sword.effect.goldBonus
            spawnFloatingText(`+${sword.effect.goldBonus} G`, window.innerWidth / 2 + 50, window.innerHeight / 2 - 50, 300, "gold-bonus")
        }
        giveGold(gold)

        setTotalGoldEarned(prev => prev + gold)
        setMonstersKilled(prev => prev + 1)

        setZoneProgress(prev => ({
            ...prev,
            [zone]: (prev[zone] || 0) + 1
        }))

        spawnMonster()
    }

    // Spawns a new monster based on the current zone
    function spawnMonster() {

        const currentZone = ZONES[zone]

        setMonster({
            hp: currentZone.hp,
            maxHp: currentZone.hp,
            gold: currentZone.gold,
            img: currentZone.img,
            bgcolor: currentZone.bgcolor
        })
    }

    // Reduces monster HP, never below 0
    function applyDamage(damage) {
        setMonster(prev => ({
            ...prev,
            hp: Math.max(0, prev.hp - damage)
        }))
    }

    // Handles a click on the monster: deals damage based on equipped weapon
    function hit(e) {
        let damage = 0  
        setTotalClicks(prev => prev + 1)   

        switch (selectedWeapon) {
            case "stick":
                damage = 1 + stick.level * stick.power

                if (Math.random() < stick.effect.doubleHitChance / 100) {  
                   
                    applyDamage(damage)
                    applyDamage(damage)
                    spawnFloatingText(`-${damage}` , e.clientX,  e.clientY, 80, "double")
                    spawnFloatingText(`-${damage}` , e.clientX + 20, e.clientY - 40, 160, "double")
                    setDoubleHits(prev => prev + 1)

                } else {
                    applyDamage(damage)
                    spawnFloatingText(`-${damage}`, e.clientX, e.clientY)
                }

                break

            case "sword":
                damage = 10 + sword.level * sword.power
                applyDamage(damage)
                spawnFloatingText(`-${damage}`, e.clientX, e.clientY)
                break

            case "axe":
                damage = 20 + axe.level * axe.power

                if (Math.random() < axe.effect.critChance / 100) {
                    damage *= 2
                    applyDamage(damage)
                    spawnFloatingText(`-${damage}`, e.clientX, e.clientY, 80, "crit")
                    setCriticalHits(prev => prev + 1)
                }
                else {
                    applyDamage(damage)
                    spawnFloatingText(`-${damage}`, e.clientX, e.clientY)
                }
                break
            default:
                break
        }

  
    }

    // Idle DPS loop: applies damage to the monster every frame based on heroes power
    useEffect(() => {

        let lastTime = performance.now()
        let id

        function loop(time) {

            const delta = time - lastTime
            lastTime = time

            const idleDamage = getIdleDamage() * delta / 1000

            applyDamage(idleDamage)

            id = requestAnimationFrame(loop)
        }

        id = requestAnimationFrame(loop)

        return () => cancelAnimationFrame(id)

    }, [villager.level, witch.level, knight.level])

    // const to prevent double-triggering
    const isDeadRef = useRef(false)

    // Triggers killMonster() once when HP reaches 0, guarded by isDeadRef to prevent double-triggering 
    useEffect(() => {
        if (monster.hp <= 0 && !isDeadRef.current) {
            isDeadRef.current = true
            killMonster()
        }
        if (monster.hp > 0) {
            isDeadRef.current = false
        }
    }, [monster.hp])

    // Tracks total time played, incremented every second
    useEffect(() => {
        const interval = setInterval(() => {
            setTimePlayed(prev => prev + 1)
        }, 1000)

        return () => clearInterval(interval)
    }, [])

    // Spawns a new monster whenever the zone changes
    useEffect(() => {
        spawnMonster()
    }, [zone])

    return (
        <div>
            <link rel="icon" href="images/sword-yellow.svg"/>

            <h1>Idle Arms Slayer</h1>

            <div>
                <div className="zone-buttons">
                    {zone > 1 && (
                        <button className="prevZoneBtn" onClick={prevZone}>
                            Prev Zone
                        </button>
                    )}
                    <span>Zone {zone}</span>
                    {zone < Object.keys(ZONES).length && (
                        <button className="nextZoneBtn" onClick={nextZone} disabled={!isZoneComplete}>
                            Next Zone
                        </button>
                    )}

                </div>
            </div>
            <p>DPS: {dps.toFixed(2)}</p>
            <p>Gold: {gold}</p>
            <p>{Math.min(zoneKills, MONSTERS_TO_CLEAR)} / {MONSTERS_TO_CLEAR}</p>   
            <div className="monster-container">
                {floatingTexts.map(text => (
            <div key={text.id} className={`floating-hit ${text.type}`}
                style={{
                    position: "absolute",
                    left: text.x,
                    top: text.y
                }}>
                {text.value}
            </div>
            ))}
                <img src={monster.img} style={{ backgroundColor: monster.bgcolor }} className="clic-monster" onClick={hit} alt="Hit" />
                <div className="hp-bar">
                    <div className="hp-fill" style={{ width: `${(monster.hp / monster.maxHp) * 100}%` }}/>
                </div>
                <p>HP: {monster.hp.toFixed(1)} / {monster.maxHp}</p>
            </div>

            <div className="shop">
                <div className="weapons-list">
                    <Weapon name="stick" level={stick.level} cost={stick.cost} img="images/stick-green.svg" onUpgrade={upgradeStick} selected={selectedWeapon === "stick"} onSelect={() => setSelectedWeapon("stick")}/>
                        {stick.level >= 10 && (
                            <Weapon name="sword" level={sword.level} cost={sword.cost} img="images/sword-yellow.svg" onUpgrade={upgradeSword} selected={selectedWeapon === "sword"} onSelect={() => setSelectedWeapon("sword")}/>
                        )}
                        
                        {sword.level >= 10 && (
                            <Weapon name="axe" level={axe.level} cost={axe.cost} img="images/axe-red.svg" onUpgrade={upgradeAxe} selected={selectedWeapon === "axe"} onSelect={() => setSelectedWeapon("axe")}/>
                        )}
                </div>
                <div className="heroes-list">
                    <Hero name="villager" level={villager.level} cost={villager.cost} img="images/villager.svg" onUpgrade={upgradeVillager}/> 
                        {villager.level >= 10 && (
                            <Hero name="witch" level={witch.level} cost={witch.cost} img="images/witch.svg" onUpgrade={upgradeWitch}/>
                        )}

                        {witch.level >= 10 && (
                            <Hero name="knight" level={knight.level} cost={knight.cost} img="images/knight.svg" onUpgrade={upgradeKnight}/>
                        )}
                </div>
             </div>


            <button className="menuBtn" onClick={() => setShowMenu(true)}>
                ⚙️
            </button>
            {showMenu && (
                <div className="menu">
                    <button onClick={() => setShowStats(true)}>
                        Stats
                    </button>                              
                        {showStats && (
                            <div className="stats-modal">

                                <h2>Statistiques</h2>

                                <p>Gold gagné : {totalGoldEarned}</p>
                                <p>Monstres tués : {monstersKilled}</p>
                                <p>Clics : {totalClicks}</p>
                                <p>Temps joué : {Math.floor(timePlayed / 60)}:{(timePlayed % 60).toString().padStart(2, '0')}</p>

                                <p>Critiques : {criticalHits}</p>
                                <p>Double hits : {doubleHits}</p>

                                <p>DPS : {getIdleDamage()}</p>
                                <p>Arme équipée : {selectedWeapon}</p>

                                <button onClick={() => setShowStats(false)}>
                                    Fermer
                                </button>

                            </div>
                        )}
                    <button className="resetBtn" onClick={() => {
                        if (confirm("Êtes-vous sûr de vouloir reset la partie ?")) {
                            window.location.reload();
                            }
                        }}>
                        Reset
                    </button>
                    <button className="closeBtn" onClick={() => setShowMenu(false)}>
                        Fermer
                    </button>
                </div>
            )}
            <Analytics />
        </div>
    )
}

export default App
