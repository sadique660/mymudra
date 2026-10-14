import Link from 'next/link';
import { config } from '@/shared/data/data';

export default function Footer() {
    return (
        <footer className="bg-gray-900 text-white">
            <div className="max-w-7xl mx-auto px-6 py-16">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
                    {/* Company Info */}
                    <div>
                        <h3 className="text-2xl font-light mb-6 tracking-tight">{config.company.name}</h3>
                        <p className="text-gray-400 leading-relaxed font-light">
                            Your trusted financial partner for all loan needs, delivering excellence and reliability.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="text-lg font-light mb-6">Quick Links</h3>
                        <ul className="space-y-3">
                            <li>
                                <Link href="/privacy-policy" className="text-gray-400 hover:text-white transition-colors font-light">
                                    Privacy Policy
                                </Link>
                            </li>
                            <li>
                                <Link href="/terms-conditions" className="text-gray-400 hover:text-white transition-colors font-light">
                                    Terms & Conditions
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* App Download */}
                    <div>
                        <h3 className="text-lg font-light mb-6">Download Our App</h3>
                        <div className="space-y-3">
                            {/* Commented out Google Play link */}
                            {/* <button className="w-full bg-gray-800 hover:bg-gray-700 text-white py-3 px-4 rounded-lg transition-colors duration-300 text-sm font-light">
                Get it on Google Play
              </button> */}

                            <Link
                                href={config.appDownload.apk}
                                // target=''
                                download
                                className="block w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg text-center transition-colors duration-300 text-sm font-light"
                            >
                                Download APK
                            </Link>
                        </div>
                    </div>

                    {/* Admin */}
                    <div>
                        <h3 className="text-lg font-light mb-6">Admin</h3>
                        <Link
                            href="/login"
                            target='_blank'
                            className="inline-block bg-gray-800 hover:bg-gray-700 text-white py-3 px-6 rounded-lg transition-colors duration-300 text-sm font-light"
                        >
                            Admin Login
                        </Link>
                    </div>
                </div>

                <div className="border-t border-gray-800 mt-12 pt-8 text-center">
                    <p className="text-gray-400 font-light">
                        &copy; 2024 {config.company.name}. All rights reserved.{" "}
                        <Link
                            href="https://artisanssquarepvtltd.com/"
                            target='_blank'
                            className="hover:text-white transition-colors"
                        >
                            ASPL
                        </Link>
                    </p>
                </div>
            </div>
        </footer>
    );
}