"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cities } from "@/lib/data/cities";
import { fetchMentorsWithRealProfiles, type Mentor } from "@/lib/data/mentors";
import { getStudentByLinkedIn, type Student } from "@/lib/data/students";
import { SimpleEmailModal } from "@/components/SimpleEmailModal";
import { MapPin, Loader2, Check, Info, GraduationCap, Globe, Building2, Code } from "lucide-react";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("MS in data science germany");
  const [linkedinUrl, setLinkedinUrl] = useState("https://www.linkedin.com/in/cyril-philip-varghese/");
  const [selectedCity, setSelectedCity] = useState("Bangalore");
  const [showResults, setShowResults] = useState(false);
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [studentNotFoundError, setStudentNotFoundError] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Scroll to results when they appear
  useEffect(() => {
    if (showResults && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [showResults]);

  // Populate form with sample student data and trigger search
  const populateFormFields = async (linkedinUrl: string, courseQuery: string, city: string) => {
    // Populate form fields
    setLinkedinUrl(linkedinUrl);
    setSearchQuery(courseQuery);
    setSelectedCity(city);

    // Reset error state and hide previous results
    setStudentNotFoundError(false);
    setShowResults(false);

    // Trigger search automatically
    setIsLoading(true);
    try {
      const student = getStudentByLinkedIn(linkedinUrl);

      if (!student) {
        setStudentNotFoundError(true);
        setIsLoading(false);
        return;
      }

      setCurrentStudent(student);

      const fetchedMentors = await fetchMentorsWithRealProfiles(
        courseQuery,
        linkedinUrl,
        city
      );
      setMentors(fetchedMentors);
      setShowResults(true);
    } catch (error) {
      console.error('Error fetching mentors:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Validation
  const isSearchQueryValid = searchQuery.trim().length >= 10;
  const isLinkedinUrlValid =
    linkedinUrl.trim().length > 0 &&
    linkedinUrl.includes("linkedin.com");
  const isCityValid = selectedCity.trim().length > 0;
  const isFormValid = isSearchQueryValid && isLinkedinUrlValid && isCityValid;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isFormValid) {
      return;
    }

    console.log({
      searchQuery,
      linkedinUrl,
      selectedCity,
    });

    // Reset error state
    setStudentNotFoundError(false);
    setShowResults(false);

    // Fetch mentor results with real profiles using intelligent matching
    setIsLoading(true);
    try {
      // Try to get student profile
      const student = getStudentByLinkedIn(linkedinUrl);

      if (!student) {
        // Show error if student not found
        setStudentNotFoundError(true);
        setIsLoading(false);
        return;
      }

      setCurrentStudent(student);

      const fetchedMentors = await fetchMentorsWithRealProfiles(
        searchQuery,
        linkedinUrl,
        selectedCity
      );
      setMentors(fetchedMentors);
      setShowResults(true);
    } catch (error) {
      console.error('Error fetching mentors:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Find Your Perfect Mentor
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            Connect with mentors who studied abroad in your target country
          </p>
        </div>

        {/* Search Form Card */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Start Your Search</CardTitle>
            <CardDescription>
              Tell us about your study abroad plans and we'll match you with the perfect mentors
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* All inputs in one row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Search Query Input */}
                <div className="space-y-2">
                  <Label htmlFor="search-query">
                    What do you want to study? <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="search-query"
                    type="text"
                    placeholder="e.g., MS in Data Science"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={
                      searchQuery.length > 0 && !isSearchQueryValid
                        ? "border-red-500 focus-visible:ring-red-500"
                        : ""
                    }
                  />
                  {searchQuery.length > 0 && !isSearchQueryValid && (
                    <p className="text-xs text-red-500">
                      Min 10 characters
                    </p>
                  )}
                </div>

                {/* LinkedIn URL Input */}
                <div className="space-y-2">
                  <Label htmlFor="linkedin-url">
                    LinkedIn Profile URL <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="linkedin-url"
                    type="url"
                    placeholder="linkedin.com/in/your-profile"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    className={
                      linkedinUrl.length > 0 && !isLinkedinUrlValid
                        ? "border-red-500 focus-visible:ring-red-500"
                        : ""
                    }
                  />
                  {linkedinUrl.length > 0 && !isLinkedinUrlValid && (
                    <p className="text-xs text-red-500">
                      Invalid LinkedIn URL
                    </p>
                  )}
                </div>

                {/* City Dropdown */}
                <div className="space-y-2">
                  <Label htmlFor="city">
                    Current City <span className="text-red-500">*</span>
                  </Label>
                  <Select value={selectedCity} onValueChange={setSelectedCity}>
                    <SelectTrigger id="city">
                      <SelectValue placeholder="Select city" />
                    </SelectTrigger>
                    <SelectContent>
                      {cities.map((city) => (
                        <SelectItem key={city} value={city}>
                          {city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={!isFormValid || isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Finding Mentors...
                  </>
                ) : (
                  "Find Mentors"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Footer Note */}
        {!showResults && (
          <p className="text-center text-sm text-slate-500 dark:text-slate-400">
            We'll match you with mentors who share your background
          </p>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-slate-600" />
            <p className="text-lg text-slate-600 dark:text-slate-400">
              Finding your perfect mentor matches...
            </p>
          </div>
        )}

        {/* Student Not Found Error */}
        {studentNotFoundError && !isLoading && (
          <Card className="border-red-200 bg-red-50 dark:bg-red-950 dark:border-red-800">
            <CardHeader>
              <CardTitle className="text-red-800 dark:text-red-200 flex items-center gap-2">
                <Info className="w-5 h-5" />
                LinkedIn Profile Not Found
              </CardTitle>
              <CardDescription className="text-red-700 dark:text-red-300">
                We couldn't find a student profile matching the LinkedIn URL you provided.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-red-800 dark:text-red-200 mb-3">
                  Please try one of these sample profiles to see how the matching works:
                </p>
                <div className="space-y-2">
                  <div className="bg-white dark:bg-slate-900 rounded-lg p-3 border border-red-200 dark:border-red-800">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Cyril Varghese - Software Engineer</p>
                    <code className="text-xs text-blue-600 dark:text-blue-400 break-all block mb-1.5">
                      https://www.linkedin.com/in/cyril-philip-varghese/
                    </code>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">
                      MS in Data Science
                    </p>
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={() => populateFormFields('https://www.linkedin.com/in/cyril-philip-varghese/', 'MS in Data Science', 'Bangalore')}
                    >
                      Use this Student data
                    </Button>
                  </div>
                  <div className="bg-white dark:bg-slate-900 rounded-lg p-3 border border-red-200 dark:border-red-800">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Aisha Khan - Data Analyst</p>
                    <code className="text-xs text-blue-600 dark:text-blue-400 break-all block mb-1.5">
                      https://www.linkedin.com/in/aisha-khan-analytics/
                    </code>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">
                      MS in Data Science
                    </p>
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={() => populateFormFields('https://www.linkedin.com/in/aisha-khan-analytics/', 'MS in Data Science', 'Mumbai')}
                    >
                      Use this Student data
                    </Button>
                  </div>
                  <div className="bg-white dark:bg-slate-900 rounded-lg p-3 border border-red-200 dark:border-red-800">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Meera Nair - UX Designer</p>
                    <code className="text-xs text-blue-600 dark:text-blue-400 break-all block mb-1.5">
                      https://www.linkedin.com/in/meera-design-student/
                    </code>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">
                      MDes in Product Design
                    </p>
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={() => populateFormFields('https://www.linkedin.com/in/meera-design-student/', 'MDes in Product Design', 'Bangalore')}
                    >
                      Use this Student data
                    </Button>
                  </div>
                  <div className="bg-white dark:bg-slate-900 rounded-lg p-3 border border-red-200 dark:border-red-800">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Aman Gupta - Full Stack Developer</p>
                    <code className="text-xs text-blue-600 dark:text-blue-400 break-all block mb-1.5">
                      https://www.linkedin.com/in/aman-fullstack-dev/
                    </code>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">
                      MS in Computer Science
                    </p>
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={() => populateFormFields('https://www.linkedin.com/in/aman-fullstack-dev/', 'MS in Computer Science', 'Bangalore')}
                    >
                      Use this Student data
                    </Button>
                  </div>
                </div>
              </div>
              <Button
                variant="outline"
                className="w-full border-red-300 text-red-700 hover:bg-red-100 dark:border-red-700 dark:text-red-300 dark:hover:bg-red-900"
                onClick={() => setStudentNotFoundError(false)}
              >
                Try Again
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Mentor Cards */}
        {showResults && !isLoading && mentors.length > 0 && (
          <div ref={resultsRef} className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
                Your Top 3 Mentor Matches
              </h2>
              <p className="text-slate-600 dark:text-slate-400 mt-2">
                Based on your background and study goals
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {mentors.map((mentor) => (
                <Card key={mentor.id} className="hover:shadow-xl transition-shadow cursor-pointer">
                  <CardContent className="pt-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                      {/* Avatar */}
                      <Avatar className="w-20 h-20">
                        <AvatarImage src={mentor.profilePicUrl} alt={mentor.name} />
                        <AvatarFallback>{mentor.name.charAt(0)}</AvatarFallback>
                      </Avatar>

                      {/* Name and Badge */}
                      <div className="space-y-2">
                        <h3 className="font-bold text-lg">{mentor.name}</h3>
                        <div className="flex gap-2 flex-wrap justify-center">
                          <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-100">
                            {mentor.badge}
                          </Badge>
                          {mentor.matchScore !== undefined && mentor.matchBreakdown && (
                            <Popover>
                              <PopoverTrigger asChild>
                                <Badge variant="outline" className="border-blue-500 text-blue-700 font-semibold cursor-help hover:bg-blue-50">
                                  {mentor.matchScore}% Match
                                  <Info className="w-3 h-3 ml-1" />
                                </Badge>
                              </PopoverTrigger>
                              <PopoverContent className="w-72 p-4">
                                <div className="space-y-4">
                                  <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                                    <Info className="w-4 h-4 text-slate-500" />
                                    <h4 className="font-semibold text-sm text-slate-700">Match Breakdown</h4>
                                  </div>

                                  <div className="space-y-3">
                                    {/* Course Match */}
                                    <div className="space-y-1.5">
                                      <div className="flex items-center justify-between text-xs">
                                        <div className="flex items-center gap-2">
                                          <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                                          <span className="text-slate-600">Course Match</span>
                                        </div>
                                        <span className="font-medium text-slate-700">{mentor.matchBreakdown.courseMatch}/40</span>
                                      </div>
                                      <div className="w-full bg-slate-100 rounded-full h-1.5">
                                        <div
                                          className="bg-gradient-to-r from-blue-500 to-blue-600 h-1.5 rounded-full transition-all"
                                          style={{ width: `${(mentor.matchBreakdown.courseMatch / 40) * 100}%` }}
                                        />
                                      </div>
                                    </div>

                                    {/* Country Match */}
                                    <div className="space-y-1.5">
                                      <div className="flex items-center justify-between text-xs">
                                        <div className="flex items-center gap-2">
                                          <Globe className="w-3.5 h-3.5 text-slate-400" />
                                          <span className="text-slate-600">Country Match</span>
                                        </div>
                                        <span className="font-medium text-slate-700">{mentor.matchBreakdown.countryMatch}/20</span>
                                      </div>
                                      <div className="w-full bg-slate-100 rounded-full h-1.5">
                                        <div
                                          className="bg-gradient-to-r from-blue-400 to-blue-500 h-1.5 rounded-full transition-all"
                                          style={{ width: `${(mentor.matchBreakdown.countryMatch / 20) * 100}%` }}
                                        />
                                      </div>
                                    </div>

                                    {/* City Match */}
                                    <div className="space-y-1.5">
                                      <div className="flex items-center justify-between text-xs">
                                        <div className="flex items-center gap-2">
                                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                          <span className="text-slate-600">City Match</span>
                                        </div>
                                        <span className="font-medium text-slate-700">{mentor.matchBreakdown.cityMatch}/15</span>
                                      </div>
                                      <div className="w-full bg-slate-100 rounded-full h-1.5">
                                        <div
                                          className="bg-gradient-to-r from-blue-300 to-blue-400 h-1.5 rounded-full transition-all"
                                          style={{ width: `${(mentor.matchBreakdown.cityMatch / 15) * 100}%` }}
                                        />
                                      </div>
                                    </div>

                                    {/* Skills Overlap */}
                                    <div className="space-y-1.5">
                                      <div className="flex items-center justify-between text-xs">
                                        <div className="flex items-center gap-2">
                                          <Code className="w-3.5 h-3.5 text-slate-400" />
                                          <span className="text-slate-600">Skills Overlap</span>
                                        </div>
                                        <span className="font-medium text-slate-700">{mentor.matchBreakdown.skillsMatch}/15</span>
                                      </div>
                                      <div className="w-full bg-slate-100 rounded-full h-1.5">
                                        <div
                                          className="bg-gradient-to-r from-blue-400 to-blue-500 h-1.5 rounded-full transition-all"
                                          style={{ width: `${(mentor.matchBreakdown.skillsMatch / 15) * 100}%` }}
                                        />
                                      </div>
                                    </div>

                                    {/* Industry Match */}
                                    <div className="space-y-1.5">
                                      <div className="flex items-center justify-between text-xs">
                                        <div className="flex items-center gap-2">
                                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                                          <span className="text-slate-600">Industry Match</span>
                                        </div>
                                        <span className="font-medium text-slate-700">{mentor.matchBreakdown.industryMatch}/10</span>
                                      </div>
                                      <div className="w-full bg-slate-100 rounded-full h-1.5">
                                        <div
                                          className="bg-gradient-to-r from-blue-300 to-blue-400 h-1.5 rounded-full transition-all"
                                          style={{ width: `${(mentor.matchBreakdown.industryMatch / 10) * 100}%` }}
                                        />
                                      </div>
                                    </div>
                                  </div>

                                  {/* Total Score */}
                                  <div className="pt-3 border-t border-slate-200">
                                    <div className="flex justify-between items-center">
                                      <span className="text-sm font-semibold text-slate-700">Total Match</span>
                                      <span className="text-xl font-bold text-blue-600">
                                        {mentor.matchScore}%
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </PopoverContent>
                            </Popover>
                          )}
                          {mentor.preStudyBackground.city.toLowerCase() === selectedCity.toLowerCase() && (
                            <Badge variant="outline" className="border-green-500 bg-green-50 text-green-700 font-semibold">
                              <Check className="w-3 h-3 mr-1" />
                              Same City
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Current Role */}
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                          {mentor.currentRole}
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {mentor.currentCompany}
                        </p>
                      </div>

                      {/* Education - What they studied */}
                      <div className="w-full bg-slate-50 dark:bg-slate-800 rounded-lg p-3 space-y-1">
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
                          Studied
                        </p>
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                          {mentor.postgradCourse.degree} in {mentor.postgradCourse.specialization}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {mentor.postgradCourse.university}, {mentor.postgradCourse.country}
                        </p>
                        <p className="text-xs text-slate-500">
                          Graduated {mentor.postgradCourse.graduationYear}
                        </p>
                      </div>

                      {/* Pre-Study Background */}
                      <div className="w-full bg-blue-50 dark:bg-blue-950 rounded-lg p-3 space-y-2">
                        <p className="text-xs font-semibold text-blue-700 dark:text-blue-300 uppercase">
                          Before Studying
                        </p>
                        <div className="space-y-1 text-left">
                          <div className="flex items-start gap-2">
                            <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0 text-blue-600" />
                            <p className="text-sm text-slate-700 dark:text-slate-300">
                              From {mentor.preStudyBackground.city}
                            </p>
                          </div>
                          <p className="text-sm text-slate-700 dark:text-slate-300">
                            {mentor.preStudyBackground.role} in {mentor.preStudyBackground.industry}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            {mentor.preStudyBackground.yearsOfExperience} years experience
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {mentor.preStudyBackground.skills.slice(0, 3).map((skill, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs bg-white dark:bg-slate-900">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {/* Languages Spoken */}
                      <div className="flex flex-wrap gap-2 justify-center items-center">
                        <p className="text-xs text-slate-500 dark:text-slate-400">Speaks:</p>
                        {mentor.languages.map((language, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {language}
                          </Badge>
                        ))}
                      </div>

                      {/* Connect Button */}
                      <Button
                        className="w-full mt-2"
                        variant="default"
                        onClick={() => {
                          setSelectedMentor(mentor);
                          setIsEmailModalOpen(true);
                        }}
                      >
                        Connect with {mentor.name.split(" ")[0]}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Email Modal */}
        {selectedMentor && currentStudent && (
          <SimpleEmailModal
            open={isEmailModalOpen}
            onOpenChange={setIsEmailModalOpen}
            mentor={selectedMentor}
            student={currentStudent}
            matchScore={selectedMentor.matchScore}
          />
        )}
      </div>
    </main>
  );
}
