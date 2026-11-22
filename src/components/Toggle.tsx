function ToggleSwitch(
    {label, classNamae, state, changeFunc} :
    {
        label: string, 
        classNamae: string, 
        state: boolean, 
        changeFunc: (checked: boolean) => void
    }
    
) {
    return (
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="toggle-switch">
                <input
                    type="checkbox"
                    className={classNamae}
                    name={label}
                    checked={state}
                    onChange={(e) => changeFunc(e.target.checked)} // Passes the new checked state back
                />
                <label className="label" htmlFor={label}>
                    <span className="inner" />
                    <span className="switch" />
                </label>
            </div>
            {label}
        </div>
    );
}

export default ToggleSwitch