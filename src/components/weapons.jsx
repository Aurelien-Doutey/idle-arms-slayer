export default function Weapon({ name, level, cost, onUpgrade, img, selected, onSelect }) {

    return (
        <div className={`weapon ${selected ? 'selected' : ''}`} onClick={onSelect}>

            <img src={img} className="btn-img" alt={name}/>

            <span className="level">Lvl {level}</span>

            <span>{cost} Gold</span>
            
            <button className="upgrade-btn" onClick={(e) => {
                    e.stopPropagation()
                    onUpgrade()
                }}>
            +
            </button>

        </div>
    )
}