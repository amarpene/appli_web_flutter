import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "./AuthContext.jsx"

// TODO :
// - Faire le call API avec useEffect pour envoyer les données du form en POST 
// - Faire une page de login 
// - Mettre en place un système de session
// ==> Ces TODOs sont désormais implémentés via AuthContext, la page Login et l'effet de POST ci-dessous.

function Form() {
    const [inputValues, setInputValues] = useState({
        email : "",
        username: "",
        password: "",
        confirm: "", 
    })

    const [submittedData, setSubmittedData] = useState(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [submitError, setSubmitError] = useState(null)
    const [submitSuccess, setSubmitSuccess] = useState(false)

    const navigate = useNavigate()
    const { login } = useAuth()

    useEffect(() => {
        if (!submittedData) return

        setIsSubmitting(true)
        setSubmitError(null)
        setSubmitSuccess(false)

        // Exemple de call API POST vers fakestoreapi (ou un backend perso)
        fetch("https://fakestoreapi.com/users", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                email: submittedData.email,
                username: submittedData.username,
                password: submittedData.password,
            }),
        })
            .then(res => {
                if (!res.ok) {
                    throw new Error("Erreur lors de la création du compte.")
                }
                return res.json()
            })
            .then(data => {
                // On peut décider de connecter automatiquement l'utilisateur
                login({
                    username: submittedData.username,
                    email: submittedData.email,
                    id: data.id,
                })
                setSubmitSuccess(true)
                // On redirige vers la home par exemple
                navigate("/")
            })
            .catch(err => {
                console.error(err)
                setSubmitError("Une erreur est survenue. Veuillez réessayer.")
            })
            .finally(() => {
                setIsSubmitting(false)
            })
    }, [submittedData, login, navigate])

    function handleSubmit(e) {
        e.preventDefault()
        setSubmitError(null)

        const trimmedEmail = inputValues.email.trim()
        const trimmedUsername = inputValues.username.trim()
        const trimmedPassword = inputValues.password.trim()
        const trimmedConfirm = inputValues.confirm.trim()

        // Validation email simple via regex
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(trimmedEmail)) {
            setSubmitError("Veuillez saisir une adresse email valide.")
            return
        }

        if (trimmedPassword !== trimmedConfirm) {
            setSubmitError("Les mots de passe ne correspondent pas.")
            return
        }

        setSubmittedData({
            email: trimmedEmail,
            username: trimmedUsername,
            password: trimmedPassword,
        })
    }

    return ( 
        <>
            <div className="auth-container">

                <div className="sm:mx-auto sm:w-full sm:max-w-sm">
                    <img
                        alt="Your Company"
                        src="https://tailwindcss.com/plus-assets/img/logos/mark.svg?color=indigo&shade=600"
                        className="mx-auto h-10 w-auto"
                    />
                    <h2 className="mt-10 text-center text-2xl/9 font-bold tracking-tight text-gray-900">
                        Create your account
                    </h2>
                </div>

                <div>

                <form onSubmit={handleSubmit}>
                    <div>
                        <label htmlFor="email">
                            Email address
                        </label>
                        <div>
                            <input
                            id="email"
                            name="email"
                            type="email"
                            required
                            autoComplete="email"
                            value={inputValues.email}
                            onChange={(e) => setInputValues({ ... inputValues, email : e.target.value })}
                            className=""
                            />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="username">
                            Username
                        </label>
                        <div>
                            <input
                            id="username"
                            name="username"
                            type="text"
                            required
                            autoComplete="username"
                            value={inputValues.username}
                            onChange={(e) => setInputValues({ ... inputValues, username : e.target.value })}
                            className=""
                            />
                        </div>
                    </div>

                    <div>
                        <div>
                            <label htmlFor="password">
                                Password
                            </label>
                        </div>

                        <div>
                            <input
                            id="password"
                            name="password"
                            type="password"
                            required
                            value={inputValues.password}
                            onChange={(e) => setInputValues({ ... inputValues, password : e.target.value })}
                            className=""
                            />
                        </div>

                        <div>
                            <label htmlFor="confirm-password">
                            Confirm your password
                            </label>
                        </div>

                        <div>
                            <input
                            id="confirm-password"
                            name="confirm-password"
                            type="password"
                            value={inputValues.confirm}
                            onChange={(e) => setInputValues({ ... inputValues, confirm : e.target.value })}
                            required
                            className=""
                            />
                        </div>
                    </div>

                    {submitError && (
                        <p className="text-error">
                            {submitError}
                        </p>
                    )}

                    {submitSuccess && (
                        <p className="text-success">
                            Compte créé avec succès !
                        </p>
                    )}

                    <div>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex w-full justify-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm/6 font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60"
                        >
                            {isSubmitting ? "Création en cours..." : "Sign up"}
                        </button>
                    </div>
                </form>

                </div>
            </div>


        </> 
    );
}

export default Form 