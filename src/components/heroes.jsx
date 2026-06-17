export default function Hero({ name, level, cost, onUpgrade, img }) {

    return (
        <div className="hero">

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